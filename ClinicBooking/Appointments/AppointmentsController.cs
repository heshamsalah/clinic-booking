using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace ClinicBooking.Appointments;

[ApiController]
[Route("appointments")]
public class AppointmentsController(BookingService bookingService) : ControllerBase
{
    private const int MaxDays = 31;

    [HttpGet]
    public async Task<ActionResult<List<AppointmentDto>>> GetAppointments(
        [BindRequired] int doctorId,
        [BindRequired] DateOnly date)
    {
        if (!await bookingService.DoctorExists(doctorId))
        {
            return Problem(detail: "Doctor not found.", statusCode: StatusCodes.Status404NotFound);
        }

        var appointments = await bookingService.GetAppointments(doctorId, date);

        return Ok(appointments);
    }

    [HttpGet("all")]
    public async Task<ActionResult<List<AppointmentDto>>> GetAllAppointments(
        [BindRequired] DateOnly from,
        [BindRequired] DateOnly to)
    {
        if (to < from || to.DayNumber - from.DayNumber >= MaxDays)
        {
            return Problem(
                detail: $"Choose a first and a last day, up to {MaxDays} days.",
                statusCode: StatusCodes.Status400BadRequest);
        }

        var appointments = await bookingService.GetAllAppointments(from, to);

        return Ok(appointments);
    }

    [HttpGet("hours")]
    public ActionResult<ClinicHoursDto> GetHours()
    {
        var times = ClinicHours.GetStartTimes().Select(time => time.ToString(@"hh\:mm")).ToList();
        var openDays = ClinicHours.GetOpenDays().Select(day => (int)day).ToList();

        var slotMinutes = (int)ClinicHours.SlotLength.TotalMinutes;

        return Ok(new ClinicHoursDto(times, openDays, slotMinutes, bookingService.GetLastBookingDay()));
    }

    [HttpPost]
    public async Task<ActionResult<AppointmentDto>> Book(BookAppointmentRequest request)
    {
        var result = await bookingService.Book(request);

        return result.Error is null
            ? CreatedAtAction(nameof(GetAppointments), result.Appointment)
            : ProblemOf(result);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Cancel(int id)
    {
        var result = await bookingService.Cancel(id);

        return result.Error is null ? NoContent() : ProblemOf(result);
    }

    [HttpPut("{id:int}/attended")]
    public async Task<IActionResult> SetAttended(int id, [FromBody] bool hasAttended)
    {
        var result = await bookingService.SetAttended(id, hasAttended);

        return result.Error is null ? NoContent() : ProblemOf(result);
    }

    private ObjectResult ProblemOf(BookingResult result)
    {
        var statusCode = result.Error switch
        {
            BookingError.NotFound => StatusCodes.Status404NotFound,
            BookingError.Conflict => StatusCodes.Status409Conflict,
            _ => StatusCodes.Status400BadRequest
        };

        return Problem(detail: result.Message, statusCode: statusCode);
    }
}
