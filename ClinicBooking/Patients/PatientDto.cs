namespace ClinicBooking.Patients;

public record PatientDto(int Id, string FullName, string Phone, DateOnly DateOfBirth);
