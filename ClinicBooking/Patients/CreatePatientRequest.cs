using System.ComponentModel.DataAnnotations;

namespace ClinicBooking.Patients;

public record CreatePatientRequest(
    [Required(ErrorMessage = "Full name is required.")]
    string FullName,
    [Required(ErrorMessage = "Phone is required.")]
    [RegularExpression("^[0-9]{8}$", ErrorMessage = "Phone must be exactly 8 digits.")]
    string Phone,
    [Required(ErrorMessage = "Date of birth is required.")]
    DateOnly? DateOfBirth);
