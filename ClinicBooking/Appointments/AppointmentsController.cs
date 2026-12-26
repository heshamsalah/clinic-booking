using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace ClinicBooking.Appointments;

[ApiController]
[Route("appointments")]
public class AppointmentsController(BookingService bookingService) : ControllerBase
{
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

    [HttpPost]
    public async Task<ActionResult<AppointmentDto>> Book(BookAppointmentRequest request)
    {
        var result = await bookingService.Book(request);

        return result.Error switch
        {
            BookingError.Invalid => Problem(detail: result.Message, statusCode: StatusCodes.Status400BadRequest),
            BookingError.NotFound => Problem(detail: result.Message, statusCode: StatusCodes.Status404NotFound),
            BookingError.Conflict => Problem(detail: result.Message, statusCode: StatusCodes.Status409Conflict),
            // Status: 201. Header: the URL of GetAppointments (/appointments). Body: the new appointment as JSON.
            _ => CreatedAtAction(nameof(GetAppointments), result.Appointment)
        };
    }

    [HttpDelete("{id:int}")] // route parameter
    public async Task<IActionResult> Cancel(int id)
    {
        if (!await bookingService.Cancel(id))
        {
            return Problem(detail: "Appointment not found.", statusCode: StatusCodes.Status404NotFound);
        }

        return NoContent();
    }
}
