using ClinicBooking.Doctors;
using ClinicBooking.Patients;

namespace ClinicBooking.Appointments;

// This file describes one appointment. ClinicBookingDbContext.cs uses it, so EF Core can make the Appointments table.
public class Appointment
{
    public int Id { get; set; }
    public int DoctorId { get; set; }
    public Doctor Doctor { get; set; } = null!;
    public int PatientId { get; set; }
    public Patient Patient { get; set; } = null!;
    public DateTime StartsAt { get; set; }
    public bool IsCancelled { get; set; }
}
