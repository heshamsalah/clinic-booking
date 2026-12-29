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
        if (!patientService.IsValidDateOfBirth(request.DateOfBirth!.Value))
        {
            ModelState.AddModelError(nameof(request.DateOfBirth), "Please enter a valid date of birth.");
            return ValidationProblem(ModelState);
        }

        var patient = await patientService.AddPatient(request);
        if (patient is null)
        {
            return Problem(detail: "This patient already exists.", statusCode: StatusCodes.Status409Conflict);
        }

        return CreatedAtAction(nameof(GetPatients), patient);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> RemovePatient(int id)
    {
        if (!await patientService.PatientExists(id))
        {
            return Problem(detail: "Patient not found.", statusCode: StatusCodes.Status404NotFound);
        }

        if (!await patientService.RemoveIfNeverBooked(id))
        {
            return Problem(
                detail: "This patient has appointments, so they cannot be removed.",
                statusCode: StatusCodes.Status409Conflict);
        }

        return NoContent();
    }
}
