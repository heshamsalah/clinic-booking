using System.ComponentModel.DataAnnotations;

namespace ClinicBooking.Appointments;

public class BookAppointmentRequest
{
    // int? can be null, so [Required] can tell when it's missing. A normal int would become 0 and pass.
    [Required(ErrorMessage = "Doctor is required.")]
    public int? DoctorId { get; set; }

    [Required(ErrorMessage = "Patient is required.")]
    public int? PatientId { get; set; }

    [Required(ErrorMessage = "Start time is required.")]
    public DateTime? StartsAt { get; set; }

    public BookAppointmentRequest(int? doctorId, int? patientId, DateTime? startsAt)
    {
        DoctorId = doctorId;
        PatientId = patientId;
        StartsAt = startsAt;
    }
}
