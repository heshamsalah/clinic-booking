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
            new Patient { Id = Patient, FirstName = "Ali", LastName = "Hassan", Phone = "51234567", DateOfBirth = new DateOnly(1990, 5, 1) },
            new Patient { Id = OtherPatient, FirstName = "Mona", LastName = "Salem", Phone = "61234567", DateOfBirth = new DateOnly(1992, 5, 1) });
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

    private async Task<Appointment> AddAppointment(DateTime startsAt)
    {
        var appointment = new Appointment { DoctorId = Doctor, PatientId = Patient, StartsAt = startsAt };

        _db.Appointments.Add(appointment);
        await _db.SaveChangesAsync();

        return appointment;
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
        Assert.Equal("Ali Hassan", result.Appointment!.PatientName);
        Assert.Equal("KW", result.Appointment.PatientCountry);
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
    public async Task Cancel_FreesTheSlotAndKeepsTheRow()
    {
        var booked = await Book(Doctor, Patient, FreeSlot);

        var cancelled = await _service.Cancel(booked.Appointment!.Id);
        var bookedAgain = await Book(Doctor, Patient, FreeSlot);

        Assert.Null(cancelled.Error);
        Assert.Null(bookedAgain.Error);
        Assert.Equal(2, await _db.Appointments.CountAsync());
    }

    [Fact]
    public async Task Cancel_UnknownAppointment_IsNotFound()
    {
        Assert.Equal(BookingError.NotFound, (await _service.Cancel(UnknownId)).Error);
    }

    [Fact]
    public async Task Cancel_Twice_IsNotFound()
    {
        var booked = await Book(Doctor, Patient, FreeSlot);
        await _service.Cancel(booked.Appointment!.Id);

        Assert.Equal(BookingError.NotFound, (await _service.Cancel(booked.Appointment.Id)).Error);
    }

    [Theory]
    [InlineData("2027-02-25T10:00:00", null)]
    [InlineData("2027-02-28T10:00:00", BookingError.Invalid)]
    [InlineData("2099-01-05T10:00:00", BookingError.Invalid)]
    public async Task Book_UpToTwoMonthsAhead(string startsAt, BookingError? expected)
    {
        Assert.Equal(expected, (await Book(Doctor, Patient, DateTime.Parse(startsAt))).Error);
    }

    [Theory]
    [InlineData("2026-12-27T08:00:00", BookingError.Invalid)]
    [InlineData("2026-12-27T08:30:00", BookingError.Invalid)]
    [InlineData("2026-12-27T09:00:00", null)]
    public async Task Cancel_OnlyBeforeTheAppointmentEnds(string startsAt, BookingError? expected)
    {
        var appointment = await AddAppointment(DateTime.Parse(startsAt));

        Assert.Equal(expected, (await _service.Cancel(appointment.Id)).Error);
    }

    [Theory]
    [InlineData("2026-12-24T10:00:00", null)]
    [InlineData("2026-12-27T08:00:00", null)]
    [InlineData("2026-12-27T15:30:00", null)]
    [InlineData("2026-12-28T08:00:00", BookingError.Invalid)]
    public async Task SetAttended_WorksFromTheDayOfTheAppointment(string startsAt, BookingError? expected)
    {
        var appointment = await AddAppointment(DateTime.Parse(startsAt));

        var result = await _service.SetAttended(appointment.Id, true);

        Assert.Equal(expected, result.Error);
        Assert.Equal(expected is null, appointment.HasAttended);
    }

    [Fact]
    public async Task SetAttended_StopsCancellingUntilItIsUndone()
    {
        var appointment = await AddAppointment(new DateTime(2026, 12, 27, 10, 0, 0));

        await _service.SetAttended(appointment.Id, true);
        Assert.Equal(BookingError.Invalid, (await _service.Cancel(appointment.Id)).Error);

        await _service.SetAttended(appointment.Id, false);
        Assert.Null((await _service.Cancel(appointment.Id)).Error);
        Assert.Equal(BookingError.NotFound, (await _service.SetAttended(appointment.Id, true)).Error);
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

    [Fact]
    public async Task GetAllAppointments_ShowsEveryDoctorInTheRangeWithCancelledOnesMarked()
    {
        await Book(Doctor, Patient, FreeSlot);
        await Book(OtherDoctor, OtherPatient, FreeSlot.AddDays(1));
        await Book(Doctor, Patient, FreeSlot.AddDays(2));
        var toCancel = await Book(OtherDoctor, OtherPatient, FreeSlot.AddHours(1));
        await _service.Cancel(toCancel.Appointment!.Id);

        var firstDay = DateOnly.FromDateTime(FreeSlot);
        var appointments = await _service.GetAllAppointments(firstDay, firstDay.AddDays(1));

        Assert.Equal(
            [FreeSlot, FreeSlot.AddHours(1), FreeSlot.AddDays(1)],
            appointments.Select(appointment => appointment.StartsAt));
        Assert.Equal([false, true, false], appointments.Select(appointment => appointment.IsCancelled));
    }

    [Fact]
    public async Task NewDatabase_HasFourDoctorsAndFourPatients()
    {
        Assert.Equal(4, await _db.Doctors.CountAsync());
        Assert.Equal(4, await _db.Patients.CountAsync(patient => patient.Id <= 4));
        Assert.Empty(await _db.Appointments.ToListAsync());
    }
}
