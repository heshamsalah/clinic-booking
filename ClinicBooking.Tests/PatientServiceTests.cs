using ClinicBooking.Appointments;
using ClinicBooking.Data;
using ClinicBooking.Patients;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace ClinicBooking.Tests;

public class PatientServiceTests : IDisposable
{
    private static readonly DateTimeOffset OneInTheMorningInKuwait = new(2026, 12, 28, 1, 0, 0, TimeSpan.FromHours(3));

    private readonly SqliteConnection _connection = new("Data Source=:memory:");
    private readonly ClinicBookingDbContext _db;
    private readonly PatientService _service;

    public PatientServiceTests()
    {
        _connection.Open();

        var options = new DbContextOptionsBuilder<ClinicBookingDbContext>()
            .UseSqlite(_connection)
            .Options;

        _db = new ClinicBookingDbContext(options);
        _db.Database.EnsureCreated();

        _service = new PatientService(_db, new FakeClock(OneInTheMorningInKuwait));
    }

    public void Dispose()
    {
        _db.Dispose();
        _connection.Dispose();
    }

    private Task<PatientDto?> Add(
        string firstName = "Ali",
        string secondName = "",
        string lastName = "Hassan",
        string phone = "51234567",
        string dateOfBirth = "1990-05-01",
        string country = "KW")
    {
        return _service.AddPatient(
            new CreatePatientRequest(firstName, secondName, lastName, phone, DateOnly.Parse(dateOfBirth), country));
    }

    [Theory]
    [InlineData("1899-12-31", false)]
    [InlineData("1900-01-01", true)]
    [InlineData("2026-12-28", true)]
    [InlineData("2026-12-29", false)]
    public void DateOfBirth_MustBeFrom1900ToTodayInKuwait(string dateOfBirth, bool expected)
    {
        Assert.Equal(expected, _service.IsValidDateOfBirth(DateOnly.Parse(dateOfBirth)));
    }

    [Theory]
    [InlineData("", "Ali Hassan")]
    [InlineData("Omar", "Ali Omar Hassan")]
    public async Task AddPatient_New_IsSavedWithAFullName(string secondName, string expectedFullName)
    {
        var added = await Add(secondName: secondName);

        var saved = Assert.Single(await _service.GetPatients(), patient => patient.Id == added!.Id);
        Assert.Equal(expectedFullName, added!.FullName);
        Assert.Equal(expectedFullName, saved.FullName);
        Assert.Equal("KW", saved.Country);
        Assert.Equal("51234567", saved.Phone);
        Assert.Equal(new DateOnly(1990, 5, 1), saved.DateOfBirth);
    }

    [Theory]
    [InlineData("Ali")]
    [InlineData("ALI")]
    public async Task AddPatient_SamePatientTwice_IsRefused(string sameFirstName)
    {
        await Add();

        Assert.Null(await Add(firstName: sameFirstName));
    }

    [Fact]
    public async Task AddPatient_OneDetailIsDifferent_IsAdded()
    {
        await Add(country: "SA");

        Assert.NotNull(await Add(country: "AE"));
        Assert.NotNull(await Add(country: "SA", firstName: "Mona"));
        Assert.NotNull(await Add(country: "SA", secondName: "Omar"));
        Assert.NotNull(await Add(country: "SA", phone: "61234567"));
        Assert.NotNull(await Add(country: "SA", dateOfBirth: "1991-05-01"));
    }

    [Fact]
    public async Task Remove_PatientWithoutAppointments_IsRemoved()
    {
        var added = await Add();

        Assert.True(await _service.RemoveIfNeverBooked(added!.Id));
        Assert.False(await _service.PatientExists(added.Id));
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Remove_PatientWithAnAppointment_IsRefused(bool isCancelled)
    {
        var added = await Add();
        _db.Appointments.Add(new Appointment
        {
            DoctorId = 1,
            PatientId = added!.Id,
            StartsAt = new DateTime(2026, 12, 28, 10, 0, 0),
            IsCancelled = isCancelled
        });
        await _db.SaveChangesAsync();

        Assert.False(await _service.RemoveIfNeverBooked(added.Id));
        Assert.True(await _service.PatientExists(added.Id));
    }
}
