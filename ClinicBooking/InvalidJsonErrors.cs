using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace ClinicBooking;

public static class InvalidJsonErrors
{
    private static readonly Dictionary<string, (string Field, string Message)> Errors = new(StringComparer.OrdinalIgnoreCase)
    {
        ["$.doctorId"] = ("DoctorId", "Doctor is invalid."),
        ["$.patientId"] = ("PatientId", "Patient is invalid."),
        ["$.startsAt"] = ("StartsAt", "Please enter a valid start time."),
        ["$.firstName"] = ("FirstName", "First name is invalid."),
        ["$.secondName"] = ("SecondName", "Second name is invalid."),
        ["$.lastName"] = ("LastName", "Last name is invalid."),
        ["$.country"] = ("Country", "Country is invalid."),
        ["$.phone"] = ("Phone", "Phone is invalid."),
        ["$.dateOfBirth"] = ("DateOfBirth", "Please enter a valid date of birth.")
    };

    public static void Replace(ModelStateDictionary modelState) //.NET's list of errors for one request:
    {
        modelState.Remove("request");

        var path = modelState.Keys.FirstOrDefault(key => key.StartsWith('$'));
        if (path is null)
        {
            return;
        }

        var (field, message) = Errors.GetValueOrDefault(path, ("", "The request body is invalid."));
        modelState.Remove(path);
        modelState.AddModelError(field, message);
    }
}
