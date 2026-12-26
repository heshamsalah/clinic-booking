namespace ClinicBooking.Patients;

public class PatientDto
{
    public int Id { get; }
    public string FullName { get; }
    public string Phone { get; }
    public DateOnly DateOfBirth { get; }

    public PatientDto(int id, string fullName, string phone, DateOnly dateOfBirth)
    {
        Id = id;
        FullName = fullName;
        Phone = phone;
        DateOfBirth = dateOfBirth;
    }
}
