using System.ComponentModel.DataAnnotations;

namespace ClinicBooking.Patients;

public class CreatePatientRequest
{
    [Required(ErrorMessage = "Full name is required.")]
    public string FullName { get; set; }

    [Required(ErrorMessage = "Phone is required.")]
    [RegularExpression("^[0-9]{8}$", ErrorMessage = "Phone must be exactly 8 digits.")]
    public string Phone { get; set; }

    [Required(ErrorMessage = "Date of birth is required.")]
    public DateOnly? DateOfBirth { get; set; }

    public CreatePatientRequest(string fullName, string phone, DateOnly? dateOfBirth)
    {
        FullName = fullName;
        Phone = phone;
        DateOfBirth = dateOfBirth;
    }
}
