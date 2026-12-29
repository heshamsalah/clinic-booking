namespace ClinicBooking.Doctors;

public class DoctorDto
{
    public int Id { get; }
    public string Name { get; }
    public string NameArabic { get; }
    public string Specialty { get; }
    public string SpecialtyArabic { get; }

    public DoctorDto(int id, string name, string nameArabic, string specialty, string specialtyArabic)
    {
        Id = id;
        Name = name;
        NameArabic = nameArabic;
        Specialty = specialty;
        SpecialtyArabic = specialtyArabic;
    }
}
