using ClinicBooking.Data;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace ClinicBooking.Patients;

public class PatientService(ClinicBookingDbContext db, TimeProvider timeProvider)
{
    private const int UniqueConstraintError = 2067;
    private static readonly DateOnly OldestDateOfBirth = new(1950, 1, 1);

    public async Task<List<PatientDto>> GetPatients()
    {
        return await db.Patients
            .OrderBy(patient => patient.FullName)
            .Select(patient => new PatientDto(patient.Id, patient.FullName, patient.Phone, patient.DateOfBirth))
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
            FullName = request.FullName,
            Phone = request.Phone,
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

        return new PatientDto(patient.Id, patient.FullName, patient.Phone, patient.DateOfBirth);
    }
}
