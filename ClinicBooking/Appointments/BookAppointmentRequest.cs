using System.ComponentModel.DataAnnotations;

namespace ClinicBooking.Appointments;

public record BookAppointmentRequest(
    [Required(ErrorMessage = "Doctor is required.")]
    int? DoctorId,
    [Required(ErrorMessage = "Patient is required.")]
    int? PatientId,
    [Required(ErrorMessage = "Start time is required.")]
    DateTime? StartsAt);
