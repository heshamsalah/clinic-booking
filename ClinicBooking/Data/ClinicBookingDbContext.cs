using ClinicBooking.Appointments;
using ClinicBooking.Doctors;
using ClinicBooking.Patients;
using Microsoft.EntityFrameworkCore;

namespace ClinicBooking.Data;

public class ClinicBookingDbContext(DbContextOptions<ClinicBookingDbContext> options) : DbContext(options)
{
    public DbSet<Doctor> Doctors => Set<Doctor>();
    public DbSet<Patient> Patients => Set<Patient>();
    public DbSet<Appointment> Appointments => Set<Appointment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder) // ModelBuilder is like a notebook. EF Core gives you the notebook, you write your table rules in it,
    {
        modelBuilder.Entity<Appointment>()
            .HasIndex(appointment => new { appointment.DoctorId, appointment.StartsAt })
            .IsUnique()
            .HasFilter("IsCancelled = 0");

        modelBuilder.Entity<Appointment>()
            .HasIndex(appointment => new { appointment.PatientId, appointment.StartsAt })
            .IsUnique()
            .HasFilter("IsCancelled = 0");

        modelBuilder.Entity<Doctor>().HasData(
            //EF Core turns the object into an SQL command, and the database runs it:
            new Doctor { Id = 1, Name = "Dr. Sara Ahmed", Specialty = "Dentist" },
            new Doctor { Id = 2, Name = "Dr. Omar Khalid", Specialty = "Dermatologist" },
            new Doctor { Id = 3, Name = "Dr. Layla Hassan", Specialty = "Pediatrician" },
            new Doctor { Id = 4, Name = "Dr. Yousef Ali", Specialty = "Cardiologist" });
    }
}
