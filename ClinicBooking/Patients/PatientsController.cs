using Microsoft.AspNetCore.Mvc;

namespace ClinicBooking.Patients;

[ApiController]
[Route("patients")]
public class PatientsController(PatientService patientService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<PatientDto>>> GetPatients()
    {
        var patients = await patientService.GetPatients();

        return Ok(patients);
    }

    [HttpPost]
    public async Task<ActionResult<PatientDto>> AddPatient(CreatePatientRequest request)
    {
        if (patientService.IsInFuture(request.DateOfBirth))
        {
            ModelState.AddModelError(nameof(request.DateOfBirth), "Date of birth cannot be in the future.");
            return ValidationProblem(ModelState);
        }

        var patient = await patientService.AddPatient(request);

        return CreatedAtAction(nameof(GetPatients), patient);
    }
}
