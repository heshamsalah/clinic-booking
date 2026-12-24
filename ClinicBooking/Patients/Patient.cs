namespace ClinicBooking.Patients;

public class Patient
{
    public int Id { get; set; }
    public required string FullName { get; set; }
    public required string Phone { get; set; }
    public DateOnly DateOfBirth { get; set; }
}
