using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;
using PhoneNumbers;

namespace ClinicBooking.Patients;

public static class PhoneRules
{
    public const string Kuwait = "KW";

    private static readonly PhoneNumberUtil Library = PhoneNumberUtil.GetInstance();

    public static string? FindNationalNumber(string country, string phone)
    {
        if (!Regex.IsMatch(phone, @"\A\+?[0-9]+\z"))
        {
            return null;
        }

        try
        {
            var number = Library.Parse(phone, country);
            var isFromCountry = number.CountryCode == Library.GetCountryCodeForRegion(country);

            return isFromCountry && Library.IsValidNumber(number)
                ? Library.GetNationalSignificantNumber(number)
                : null;
        }
        catch (NumberParseException)
        {
            return null;
        }
    }
}

public class ValidPhoneAttribute : ValidationAttribute
{
    protected override ValidationResult? IsValid(object? value, ValidationContext context)
    {
        var request = (CreatePatientRequest)context.ObjectInstance;

        if (string.IsNullOrEmpty(request.Phone))
        {
            return ValidationResult.Success;
        }

        return PhoneRules.FindNationalNumber(request.Country, request.Phone) is null
            ? new ValidationResult("Phone is not valid for this country.")
            : ValidationResult.Success;
    }
}
