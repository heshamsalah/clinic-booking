namespace ClinicBooking.Appointments;

public enum BookingError
{
    Invalid,
    NotFound,
    Conflict
}

public record BookingResult(AppointmentDto? Appointment, BookingError? Error, string? Message)
{
    public static BookingResult Success(AppointmentDto appointment) => new(appointment, null, null);

    public static BookingResult Fail(BookingError error, string message) => new(null, error, message);
}
