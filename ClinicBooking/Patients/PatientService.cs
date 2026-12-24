using ClinicBooking.Data;
using Microsoft.EntityFrameworkCore;

namespace ClinicBooking.Patients;

public class PatientService(ClinicBookingDbContext db, TimeProvider timeProvider)
{
    public async Task<List<PatientDto>> GetPatients()
    {
        return await db.Patients
            .OrderBy(patient => patient.FullName)
            .Select(patient => new PatientDto(patient.Id, patient.FullName, patient.Phone, patient.DateOfBirth))
            .ToListAsync();
    }

    public bool IsInFuture(DateOnly? date)
    {
        return date > DateOnly.FromDateTime(timeProvider.GetKuwaitNow());
    }

    public async Task<PatientDto> AddPatient(CreatePatientRequest request)
    {
        var patient = new Patient
        {
            FullName = request.FullName.Trim(),
            Phone = request.Phone,
            DateOfBirth = request.DateOfBirth!.Value
        };

        db.Patients.Add(patient);
        await db.SaveChangesAsync();

        return new PatientDto(patient.Id, patient.FullName, patient.Phone, patient.DateOfBirth);
    }
}
