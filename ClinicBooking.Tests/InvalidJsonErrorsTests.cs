using System.Text.Json;
using ClinicBooking.Appointments;
using ClinicBooking.Patients;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace ClinicBooking.Tests;

public class InvalidJsonErrorsTests
{
    [Theory]
    [InlineData("""{ "doctorId": "x" }""", "DoctorId", "Doctor is invalid.")]
    [InlineData("""{ "DoctorId": "x" }""", "DoctorId", "Doctor is invalid.")]
    [InlineData("""{ "patientId": "x" }""", "PatientId", "Patient is invalid.")]
    [InlineData("""{ "startsAt": "" }""", "StartsAt", "Please enter a valid start time.")]
    [InlineData("""{ "startsAt": "xx" }""", "StartsAt", "Please enter a valid start time.")]
    [InlineData("[]", "", "The request body is invalid.")]
    [InlineData("{", "", "The request body is invalid.")]
    public void Replace_UnreadableAppointment_GivesClearError(string json, string field, string message)
    {
        var modelState = ReadInvalidJson<BookAppointmentRequest>(json);

        InvalidJsonErrors.Replace(modelState);

        AssertOnlyError(modelState, field, message);
    }

    [Theory]
    [InlineData("""{ "firstName": 5 }""", "FirstName", "First name is invalid.")]
    [InlineData("""{ "secondName": 5 }""", "SecondName", "Second name is invalid.")]
    [InlineData("""{ "lastName": 5 }""", "LastName", "Last name is invalid.")]
    [InlineData("""{ "country": 965 }""", "Country", "Country is invalid.")]
    [InlineData("""{ "phone": 51234567 }""", "Phone", "Phone is invalid.")]
    [InlineData("""{ "dateOfBirth": "" }""", "DateOfBirth", "Please enter a valid date of birth.")]
    [InlineData("""{ "dateOfBirth": "xx" }""", "DateOfBirth", "Please enter a valid date of birth.")]
    public void Replace_UnreadablePatient_GivesClearError(string json, string field, string message)
    {
        var modelState = ReadInvalidJson<CreatePatientRequest>(json);

        InvalidJsonErrors.Replace(modelState);

        AssertOnlyError(modelState, field, message);
    }

    [Theory]
    [InlineData("DateOfBirth", "Date of birth is required.")]
    [InlineData("", "A non-empty request body is required.")]
    public void Replace_OtherErrors_AreNotChanged(string field, string message)
    {
        var modelState = new ModelStateDictionary();
        modelState.AddModelError(field, message);

        InvalidJsonErrors.Replace(modelState);

        AssertOnlyError(modelState, field, message);
    }

    private static ModelStateDictionary ReadInvalidJson<T>(string json)
    {
        var exception = Assert.ThrowsAny<JsonException>(() => JsonSerializer.Deserialize<T>(json, JsonSerializerOptions.Web));

        var modelState = new ModelStateDictionary();
        modelState.AddModelError("request", "The request field is required.");
        modelState.AddModelError(exception.Path!, exception.Message);

        return modelState;
    }

    private static void AssertOnlyError(ModelStateDictionary modelState, string field, string message)
    {
        var entry = Assert.Single(modelState);
        var error = Assert.Single(entry.Value!.Errors);

        Assert.Equal(field, entry.Key);
        Assert.Equal(message, error.ErrorMessage);
    }
}
