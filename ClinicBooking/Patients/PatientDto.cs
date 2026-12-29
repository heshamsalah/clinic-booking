namespace ClinicBooking.Patients;

public class PatientDto
{
    public int Id { get; }
    public string FirstName { get; }
    public string SecondName { get; }
    public string LastName { get; }
    public string FullName { get; }
    public string Country { get; }
    public string Phone { get; }
    public DateOnly DateOfBirth { get; }

    public PatientDto(Patient patient)
    {
        Id = patient.Id;
        FirstName = patient.FirstName;
        SecondName = patient.SecondName;
        LastName = patient.LastName;
        FullName = patient.FullName;
        Country = patient.Country;
        Phone = patient.Phone;
        DateOfBirth = patient.DateOfBirth;
    }
}
