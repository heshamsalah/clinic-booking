namespace ClinicBooking.Doctors;

public class Doctor
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public required string NameArabic { get; set; }
    public required string Specialty { get; set; }
    public required string SpecialtyArabic { get; set; }
}
