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

        modelBuilder.Entity<Patient>()
            .Property(patient => patient.FullName)
            .UseCollation("NOCASE");

        modelBuilder.Entity<Patient>()
            .HasIndex(patient => new { patient.FullName, patient.Phone, patient.DateOfBirth })
            .IsUnique();

        modelBuilder.Entity<Doctor>().HasData(
            //EF Core turns the object into an SQL command, and the database runs it:
            new Doctor { Id = 1, Name = "Dr. Sara Ahmed", Specialty = "Dentist" },
            new Doctor { Id = 2, Name = "Dr. Omar Khalid", Specialty = "Dermatologist" },
            new Doctor { Id = 3, Name = "Dr. Layla Hassan", Specialty = "Pediatrician" },
            new Doctor { Id = 4, Name = "Dr. Yousef Ali", Specialty = "Cardiologist" });

        modelBuilder.Entity<Patient>().HasData(
            new Patient { Id = 1, FullName = "Ahmad Hassan", Phone = "50001111", DateOfBirth = new DateOnly(1985, 3, 12) },
            new Patient { Id = 2, FullName = "Mariam Saleh", Phone = "60002222", DateOfBirth = new DateOnly(1992, 7, 25) },
            new Patient { Id = 3, FullName = "Yousef Karim", Phone = "90003333", DateOfBirth = new DateOnly(1978, 11, 4) },
            new Patient { Id = 4, FullName = "Noura Fahad", Phone = "55004444", DateOfBirth = new DateOnly(2001, 1, 18) });
    }
}
