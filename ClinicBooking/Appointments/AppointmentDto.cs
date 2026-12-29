namespace ClinicBooking.Appointments;

public class AppointmentDto
{
    public int Id { get; }
    public int DoctorId { get; }
    public int PatientId { get; }
    public string PatientName { get; }
    public string PatientCountry { get; }
    public string PatientPhone { get; }
    public DateTime StartsAt { get; }
    public bool IsCancelled { get; }
    public bool HasAttended { get; }

    public AppointmentDto(
        int id,
        int doctorId,
        int patientId,
        string patientName,
        string patientCountry,
        string patientPhone,
        DateTime startsAt,
        bool isCancelled,
        bool hasAttended)
    {
        Id = id;
        DoctorId = doctorId;
        PatientId = patientId;
        PatientName = patientName;
        PatientCountry = patientCountry;
        PatientPhone = patientPhone;
        StartsAt = startsAt;
        IsCancelled = isCancelled;
        HasAttended = hasAttended;
    }
}
