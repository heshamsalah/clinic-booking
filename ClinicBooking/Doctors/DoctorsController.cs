using Microsoft.AspNetCore.Mvc;

namespace ClinicBooking.Doctors;

[ApiController]
[Route("doctors")]
public class DoctorsController(DoctorService doctorService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<DoctorDto>>> GetDoctors()
    {
        var doctors = await doctorService.GetDoctors();

        return Ok(doctors);
    }
}
