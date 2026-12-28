using System.ComponentModel.DataAnnotations;

namespace ClinicBooking.Patients;

public class CreatePatientRequest
{
    [Required(ErrorMessage = "Full name is required.")]
    [StringLength(100, ErrorMessage = "Full name cannot be longer than 100 characters.")]
    [RegularExpression(@"^\p{L}[\p{L}\p{M}.'-]*( +\p{L}[\p{L}\p{M}.'-]*)+$", ErrorMessage = "Please enter a first and last name, with no numbers or symbols.")]
    public string FullName { get; set; }

    [Required(ErrorMessage = "Phone is required.")]
    [RegularExpression("^[24569][0-9]{7}$", ErrorMessage = "Phone must be 8 digits and start with 2, 4, 5, 6 or 9.")]
    public string Phone { get; set; }

    [Required(ErrorMessage = "Date of birth is required.")]
    public DateOnly? DateOfBirth { get; set; }

    public CreatePatientRequest(string? fullName, string phone, DateOnly? dateOfBirth)
    {
        FullName = fullName?.Trim() ?? "";
        Phone = phone;
        DateOfBirth = dateOfBirth;
    }
}
