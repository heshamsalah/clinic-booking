using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace ClinicBooking.Patients;

public class CreatePatientRequest
{
    private const string Letters = @"^\p{L}[\p{L}\p{M}.' -]*$";
    private const int MaxLength = 50;

    [Required(ErrorMessage = "First name is required.")]
    [StringLength(MaxLength, ErrorMessage = "First name cannot be longer than 50 characters.")]
    [RegularExpression(Letters, ErrorMessage = "First name cannot have numbers or symbols.")]
    public string FirstName { get; set; }

    [StringLength(MaxLength, ErrorMessage = "Second name cannot be longer than 50 characters.")]
    [RegularExpression(Letters, ErrorMessage = "Second name cannot have numbers or symbols.")]
    public string SecondName { get; set; }

    [Required(ErrorMessage = "Last name is required.")]
    [StringLength(MaxLength, ErrorMessage = "Last name cannot be longer than 50 characters.")]
    [RegularExpression(Letters, ErrorMessage = "Last name cannot have numbers or symbols.")]
    public string LastName { get; set; }

    [RegularExpression("^[A-Z]{2}$", ErrorMessage = "Country must be a 2-letter code, like KW.")]
    public string Country { get; set; }

    [Required(ErrorMessage = "Phone is required.")]
    [ValidPhone]
    public string Phone { get; set; }

    [Required(ErrorMessage = "Date of birth is required.")]
    public DateOnly? DateOfBirth { get; set; }

    public CreatePatientRequest(
        string? firstName,
        string? secondName,
        string? lastName,
        string phone,
        DateOnly? dateOfBirth,
        string? country = null)
    {
        FirstName = CleanName(firstName);
        SecondName = CleanName(secondName);
        LastName = CleanName(lastName);
        Phone = phone;
        DateOfBirth = dateOfBirth;
        Country = country ?? PhoneRules.Kuwait;
    }

    private static string CleanName(string? name)
    {
        return Regex.Replace(name ?? "", @"\s+", " ").Trim();
    }
}
