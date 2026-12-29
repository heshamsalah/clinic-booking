using System.ComponentModel.DataAnnotations;
using ClinicBooking.Patients;

namespace ClinicBooking.Tests;

public class CreatePatientRequestTests
{
    private const string BadPhone = "Phone is not valid for this country.";

    private static readonly DateOnly DateOfBirth = new(1990, 5, 1);

    [Theory]
    [InlineData("Ali", "", "Hassan")]
    [InlineData("Ali", null, "Hassan")]
    [InlineData("  Ali  ", " Omar ", " Hassan ")]
    [InlineData("Abdul Rahman", "Saad", "Al-Mutairi")]
    [InlineData("Sean", "", "O'Neil Jr.")]
    [InlineData("علي", "عمر", "حسن")]
    public void Names_Valid_HaveNoErrors(string firstName, string? secondName, string lastName)
    {
        Assert.Empty(Validate(firstName, secondName, lastName));
    }

    [Theory]
    [InlineData(null, "", "Hassan", "First name is required.")]
    [InlineData("   ", "", "Hassan", "First name is required.")]
    [InlineData("Ali", "", "", "Last name is required.")]
    [InlineData("Ali2", "", "Hassan", "First name cannot have numbers or symbols.")]
    [InlineData("Ali", "@", "Hassan", "Second name cannot have numbers or symbols.")]
    [InlineData("Ali", "", "Hassan!", "Last name cannot have numbers or symbols.")]
    public void Names_Invalid_GiveClearError(string? firstName, string secondName, string lastName, string expectedMessage)
    {
        Assert.Equal(expectedMessage, Assert.Single(Validate(firstName, secondName, lastName)));
    }

    [Theory]
    [InlineData(50, 0)]
    [InlineData(51, 3)]
    public void Names_CanHaveUpTo50CharactersEach(int length, int expectedErrors)
    {
        var name = new string('a', length);

        Assert.Equal(expectedErrors, Validate(name, name, name).Count);
    }

    [Theory]
    [InlineData("KW", "22345678")]
    [InlineData("KW", "41234567")]
    [InlineData("KW", "51234567")]
    [InlineData("KW", "60002222")]
    [InlineData("KW", "90003333")]
    [InlineData("SA", "512345678")]
    [InlineData("IN", "9876543210")]
    [InlineData("SA", "0512345678")]
    [InlineData("SA", "+966512345678")]
    [InlineData("EG", "1012345678")]
    [InlineData("AE", "501234567")]
    [InlineData("JM", "8762101234")]
    public void Phone_ValidForItsCountry_HasNoErrors(string country, string phone)
    {
        Assert.Empty(Validate("Ali", "", "Hassan", phone, country));
    }

    [Theory]
    [InlineData("KW", "", "Phone is required.")]
    [InlineData("KW", "5123456", BadPhone)]
    [InlineData("KW", "512345678", BadPhone)]
    [InlineData("KW", "11234567", BadPhone)]
    [InlineData("KW", "61234567", BadPhone)]
    [InlineData("KW", "5123456a", BadPhone)]
    [InlineData("SA", "", "Phone is required.")]
    [InlineData("SA", "51234567", BadPhone)]
    [InlineData("SA", "123456789012345", BadPhone)]
    [InlineData("SA", "+96551234567", BadPhone)]
    [InlineData("EG", "9912345678", BadPhone)]
    [InlineData("ZZ", "51234567", BadPhone)]
    public void Phone_InvalidForItsCountry_GivesClearError(string country, string phone, string expectedMessage)
    {
        Assert.Equal(expectedMessage, Assert.Single(Validate("Ali", "", "Hassan", phone, country)));
    }

    [Fact]
    public void Names_ExtraSpacesAreRemoved()
    {
        var request = new CreatePatientRequest(" Lina  Mae ", null, "Al  Omar", "51234567", DateOfBirth);

        Assert.Equal("Lina Mae", request.FirstName);
        Assert.Equal("Al Omar", request.LastName);
    }

    [Fact]
    public void Country_IsKuwaitWhenItIsNotSent()
    {
        var request = new CreatePatientRequest("Ali", null, "Hassan", "51234567", DateOfBirth);

        Assert.Equal("KW", request.Country);
    }

    [Theory]
    [InlineData("kw")]
    [InlineData("KWT")]
    [InlineData("965")]
    public void Country_NotACode_GivesClearError(string country)
    {
        Assert.Contains("Country must be a 2-letter code, like KW.", Validate("Ali", "", "Hassan", "51234567", country));
    }

    [Fact]
    public void DateOfBirth_Missing_GivesClearError()
    {
        var errors = Validate(new CreatePatientRequest("Ali", null, "Hassan", "51234567", null));

        Assert.Equal("Date of birth is required.", Assert.Single(errors));
    }

    private static List<string?> Validate(
        string? firstName,
        string? secondName,
        string lastName,
        string phone = "51234567",
        string country = "KW")
    {
        return Validate(new CreatePatientRequest(firstName, secondName, lastName, phone, DateOfBirth, country));
    }

    private static List<string?> Validate(CreatePatientRequest request)
    {
        var results = new List<ValidationResult>();
        Validator.TryValidateObject(request, new ValidationContext(request), results, validateAllProperties: true);

        return results.Select(result => result.ErrorMessage).ToList();
    }
}
