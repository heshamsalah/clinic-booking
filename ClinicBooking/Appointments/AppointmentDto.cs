namespace ClinicBooking.Appointments;

public class AppointmentDto
{
    public int Id { get; }
    public int DoctorId { get; }
    public int PatientId { get; }
    public string PatientName { get; }
    public DateTime StartsAt { get; }

    public AppointmentDto(int id, int doctorId, int patientId, string patientName, DateTime startsAt)
    {
        Id = id;
        DoctorId = doctorId;
        PatientId = patientId;
        PatientName = patientName;
        StartsAt = startsAt;
    }
}
