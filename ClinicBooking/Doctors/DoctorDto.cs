namespace ClinicBooking.Doctors;

public class DoctorDto
{
    public int Id { get; }
    public string Name { get; }
    public string Specialty { get; }

    public DoctorDto(int id, string name, string specialty)
    {
        Id = id;
        Name = name;
        Specialty = specialty;
    }
}
