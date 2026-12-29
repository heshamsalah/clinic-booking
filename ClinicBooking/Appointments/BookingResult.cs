namespace ClinicBooking.Appointments;

public enum BookingError
{
    Invalid,
    NotFound,
    Conflict
}

public class BookingResult
{
    public AppointmentDto? Appointment { get; }
    public BookingError? Error { get; }
    public string? Message { get; }

    public BookingResult(AppointmentDto? appointment, BookingError? error, string? message)
    {
        Appointment = appointment;
        Error = error;
        Message = message;
    }

    public static BookingResult Success(AppointmentDto? appointment = null)
    {
        return new BookingResult(appointment, null, null);
    }

    public static BookingResult Fail(BookingError error, string message)
    {
        return new BookingResult(null, error, message);
    }
}
