using ClinicBooking.Appointments;
using ClinicBooking.Data;
using ClinicBooking.Patients;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace ClinicBooking.Tests;

public class BookingServiceTests : IDisposable
{
    private const int Doctor = 1;
    private const int OtherDoctor = 2;
    private const int Patient = 101;
    private const int OtherPatient = 102;
    private const int UnknownId = 99;

    private static readonly DateTime FreeSlot = new(2026, 12, 28, 10, 0, 0);
    private static readonly DateTimeOffset SundayNineInKuwait = new(2026, 12, 27, 9, 0, 0, TimeSpan.FromHours(3));

    private readonly SqliteConnection _connection = new("Data Source=:memory:");
    private readonly ClinicBookingDbContext _db;
    private readonly BookingService _service;

    public BookingServiceTests()
    {
        _connection.Open();

        var options = new DbContextOptionsBuilder<ClinicBookingDbContext>()
            .UseSqlite(_connection)
            .Options;

        _db = new ClinicBookingDbContext(options);
        _db.Database.EnsureCreated();
        _db.Patients.AddRange(
            new Patient { Id = Patient, FullName = "Ali", Phone = "51234567", DateOfBirth = new DateOnly(1990, 5, 1) },
            new Patient { Id = OtherPatient, FullName = "Mona", Phone = "61234567", DateOfBirth = new DateOnly(1992, 5, 1) });
        _db.SaveChanges();

        _service = new BookingService(_db, new FakeClock(SundayNineInKuwait));
    }

    public void Dispose()
    {
        _db.Dispose();
        _connection.Dispose();
    }

    private Task<BookingResult> Book(int doctorId, int patientId, DateTime startsAt)
    {
        return _service.Book(new BookAppointmentRequest(doctorId, patientId, startsAt));
    }

    [Theory]
    [InlineData("2026-12-27T09:00:00")]
    [InlineData("2026-12-28T08:00:00")]
    [InlineData("2026-12-28T10:30:00")]
    [InlineData("2026-12-31T15:30:00")]
    public async Task Book_ValidTime_IsBooked(string startsAt)
    {
        var result = await Book(Doctor, Patient, DateTime.Parse(startsAt));

        Assert.Null(result.Error);
        Assert.Equal("Ali", result.Appointment!.PatientName);
        Assert.Equal("51234567", result.Appointment.PatientPhone);
        Assert.Equal(1, await _db.Appointments.CountAsync());
    }

    [Theory]
    [InlineData("2026-12-28T10:15:00", "Appointments must start on the hour or half hour.")]
    [InlineData("2026-12-28T10:30:01", "Appointments must start on the hour or half hour.")]
    [InlineData("2026-12-28T07:30:00", "The clinic is open from 8:00 to 16:00.")]
    [InlineData("2026-12-28T16:00:00", "The clinic is open from 8:00 to 16:00.")]
    [InlineData("2027-01-01T10:00:00", "The clinic is closed on Friday and Saturday.")]
    [InlineData("2027-01-02T10:00:00", "The clinic is closed on Friday and Saturday.")]
    [InlineData("2026-12-27T08:30:00", "You cannot book a time in the past.")]
    [InlineData("2026-12-24T10:00:00", "You cannot book a time in the past.")]
    public async Task Book_BadTime_IsRefused(string startsAt, string expectedMessage)
    {
        var result = await Book(Doctor, Patient, DateTime.Parse(startsAt));

        Assert.Equal(BookingError.Invalid, result.Error);
        Assert.Equal(expectedMessage, result.Message);
        Assert.Equal(0, await _db.Appointments.CountAsync());
    }

    [Fact]
    public async Task Book_TimeWithTimeZone_IsRefused()
    {
        var result = await Book(Doctor, Patient, DateTime.SpecifyKind(FreeSlot, DateTimeKind.Utc));

        Assert.Equal(BookingError.Invalid, result.Error);
    }

    [Theory]
    [InlineData(UnknownId, Patient, "Doctor not found.")]
    [InlineData(Doctor, UnknownId, "Patient not found.")]
    public async Task Book_UnknownDoctorOrPatient_IsNotFound(int doctorId, int patientId, string expectedMessage)
    {
        var result = await Book(doctorId, patientId, FreeSlot);

        Assert.Equal(BookingError.NotFound, result.Error);
        Assert.Equal(expectedMessage, result.Message);
    }

    [Fact]
    public async Task Book_DoctorAlreadyBooked_IsConflict()
    {
        await Book(Doctor, Patient, FreeSlot);

        var result = await Book(Doctor, OtherPatient, FreeSlot);

        Assert.Equal(BookingError.Conflict, result.Error);
        Assert.Equal("This slot is already booked.", result.Message);
    }

    [Fact]
    public async Task Book_PatientAlreadyBooked_IsConflict()
    {
        await Book(Doctor, Patient, FreeSlot);

        var result = await Book(OtherDoctor, Patient, FreeSlot);

        Assert.Equal(BookingError.Conflict, result.Error);
        Assert.Equal("This patient already has an appointment at this time.", result.Message);
    }

    [Fact]
    public async Task Book_OtherDoctorAndPatientAtSameTime_IsBooked()
    {
        await Book(Doctor, Patient, FreeSlot);

        var result = await Book(OtherDoctor, OtherPatient, FreeSlot);

        Assert.Null(result.Error);
    }

    [Theory]
    [InlineData(Doctor, OtherPatient)]
    [InlineData(OtherDoctor, Patient)]
    public async Task Database_RefusesDoubleBooking(int doctorId, int patientId)
    {
        await Book(Doctor, Patient, FreeSlot);

        _db.Appointments.Add(new Appointment { DoctorId = doctorId, PatientId = patientId, StartsAt = FreeSlot });

        await Assert.ThrowsAsync<DbUpdateException>(() => _db.SaveChangesAsync());
    }

    [Fact]
    public async Task Book_SlotTakenWhileSaving_IsConflict()
    {
        var rival = new Appointment { DoctorId = Doctor, PatientId = OtherPatient, StartsAt = FreeSlot };

        var options = new DbContextOptionsBuilder<ClinicBookingDbContext>()
            .UseSqlite(_connection)
            .AddInterceptors(new RivalBooking(_db, rival))
            .Options;

        await using var db = new ClinicBookingDbContext(options);
        var service = new BookingService(db, new FakeClock(SundayNineInKuwait));

        var result = await service.Book(new BookAppointmentRequest(Doctor, Patient, FreeSlot));

        Assert.Equal(BookingError.Conflict, result.Error);
        Assert.Equal("This time was just booked.", result.Message);
        Assert.Equal(1, await _db.Appointments.CountAsync());
    }

    [Fact]
    public async Task Cancel_FreesTheSlotAndKeepsTheRow()
    {
        var booked = await Book(Doctor, Patient, FreeSlot);

        var cancelled = await _service.Cancel(booked.Appointment!.Id);
        var bookedAgain = await Book(Doctor, Patient, FreeSlot);

        Assert.True(cancelled);
        Assert.Null(bookedAgain.Error);
        Assert.Equal(2, await _db.Appointments.CountAsync());
    }

    [Fact]
    public async Task Cancel_UnknownAppointment_ReturnsFalse()
    {
        Assert.False(await _service.Cancel(UnknownId));
    }

    [Fact]
    public async Task Cancel_Twice_ReturnsFalse()
    {
        var booked = await Book(Doctor, Patient, FreeSlot);
        await _service.Cancel(booked.Appointment!.Id);

        Assert.False(await _service.Cancel(booked.Appointment.Id));
    }

    [Fact]
    public async Task GetAppointments_ShowsOnlyActiveOnesForThatDoctorAndDay()
    {
        await Book(Doctor, Patient, FreeSlot);
        await Book(OtherDoctor, OtherPatient, FreeSlot);
        await Book(Doctor, Patient, FreeSlot.AddDays(1));
        var toCancel = await Book(Doctor, Patient, FreeSlot.AddHours(1));
        await _service.Cancel(toCancel.Appointment!.Id);

        var appointments = await _service.GetAppointments(Doctor, DateOnly.FromDateTime(FreeSlot));

        var only = Assert.Single(appointments);
        Assert.Equal(FreeSlot, only.StartsAt);
        Assert.Equal(Patient, only.PatientId);
        Assert.Equal("51234567", only.PatientPhone);
    }
}
