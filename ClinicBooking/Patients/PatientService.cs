using ClinicBooking.Data;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace ClinicBooking.Patients;

public class PatientService(ClinicBookingDbContext db, TimeProvider timeProvider)
{
    private const int UniqueConstraintError = 2067;
    private static readonly DateOnly OldestDateOfBirth = new(1900, 1, 1);

    public async Task<List<PatientDto>> GetPatients()
    {
        return await db.Patients
            .OrderBy(patient => patient.FullName)
            .Select(patient => new PatientDto(patient))
            .ToListAsync();
    }

    public bool IsValidDateOfBirth(DateOnly dateOfBirth)
    {
        var today = DateOnly.FromDateTime(timeProvider.GetKuwaitNow());

        return dateOfBirth >= OldestDateOfBirth && dateOfBirth <= today;
    }

    public async Task<PatientDto?> AddPatient(CreatePatientRequest request)
    {
        var patient = new Patient
        {
            FirstName = request.FirstName,
            SecondName = request.SecondName,
            LastName = request.LastName,
            Country = request.Country,
            Phone = PhoneRules.FindNationalNumber(request.Country, request.Phone) ?? request.Phone,
            DateOfBirth = request.DateOfBirth!.Value
        };

        db.Patients.Add(patient);

        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException exception)
            when (exception.InnerException is SqliteException { SqliteExtendedErrorCode: UniqueConstraintError })
        {
            return null;
        }

        return new PatientDto(patient);
    }

    public async Task<bool> PatientExists(int id)
    {
        return await db.Patients.AnyAsync(patient => patient.Id == id);
    }

    public async Task<bool> RemoveIfNeverBooked(int id)
    {
        var removed = await db.Patients
            .Where(patient => patient.Id == id)
            .Where(patient => !db.Appointments.Any(appointment => appointment.PatientId == patient.Id))
            .ExecuteDeleteAsync();

        return removed == 1;
    }
}
