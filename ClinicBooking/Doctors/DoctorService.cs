using ClinicBooking.Data;
using Microsoft.EntityFrameworkCore;

namespace ClinicBooking.Doctors;

public class DoctorService(ClinicBookingDbContext db)
{
    public async Task<List<DoctorDto>> GetDoctors()
    {
        return await db.Doctors
            .OrderBy(doctor => doctor.Name)
            .Select(doctor => new DoctorDto(
                doctor.Id,
                doctor.Name,
                doctor.NameArabic,
                doctor.Specialty,
                doctor.SpecialtyArabic))
            .ToListAsync();
    }
}
