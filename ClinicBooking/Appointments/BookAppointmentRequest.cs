using System.ComponentModel.DataAnnotations;

namespace ClinicBooking.Appointments;

public class BookAppointmentRequest
{
    [Required(ErrorMessage = "Doctor is required.")]
    public int? DoctorId { get; }

    [Required(ErrorMessage = "Patient is required.")]
    public int? PatientId { get; }

    [Required(ErrorMessage = "Start time is required.")]
    public DateTime? StartsAt { get; }

    public BookAppointmentRequest(int? doctorId, int? patientId, DateTime? startsAt)
    {
        DoctorId = doctorId;
        PatientId = patientId;
        StartsAt = startsAt;
    }
}
