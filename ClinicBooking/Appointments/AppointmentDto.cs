namespace ClinicBooking.Appointments;

public record AppointmentDto(int Id, int DoctorId, int PatientId, string PatientName, DateTime StartsAt);
