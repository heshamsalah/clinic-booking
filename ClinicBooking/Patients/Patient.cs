namespace ClinicBooking.Patients;

public class Patient
{
    public int Id { get; set; }
    public required string FirstName { get; set; }
    public string SecondName { get; set; } = "";
    public required string LastName { get; set; }
    public string FullName { get; private set; } = "";
    public string Country { get; set; } = PhoneRules.Kuwait;
    public required string Phone { get; set; }
    public DateOnly DateOfBirth { get; set; }
}
