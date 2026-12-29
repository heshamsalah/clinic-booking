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

    protected override void OnModelCreating(ModelBuilder modelBuilder)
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
            .HasComputedColumnSql(
                "FirstName || ' ' || IIF(SecondName = '', '', SecondName || ' ') || LastName",
                stored: true)
            .UseCollation("NOCASE");

        modelBuilder.Entity<Patient>()
            .HasIndex(patient => new { patient.FullName, patient.Country, patient.Phone, patient.DateOfBirth })
            .IsUnique();

        modelBuilder.Entity<Doctor>().HasData(
            new Doctor { Id = 1, Name = "Dr. Sara Ahmed", NameArabic = "د. سارة أحمد", Specialty = "Dentist", SpecialtyArabic = "أسنان" },
            new Doctor { Id = 2, Name = "Dr. Omar Khalid", NameArabic = "د. عمر خالد", Specialty = "Dermatologist", SpecialtyArabic = "جلدية" },
            new Doctor { Id = 3, Name = "Dr. Layla Hassan", NameArabic = "د. ليلى حسن", Specialty = "Pediatrician", SpecialtyArabic = "أطفال" },
            new Doctor { Id = 4, Name = "Dr. Yousef Ali", NameArabic = "د. يوسف علي", Specialty = "Cardiologist", SpecialtyArabic = "قلب" });

        modelBuilder.Entity<Patient>().HasData(
            new Patient { Id = 1, FirstName = "Ahmad", LastName = "Hassan", Phone = "50001111", DateOfBirth = new DateOnly(1985, 3, 12) },
            new Patient { Id = 2, FirstName = "Mariam", LastName = "Saleh", Phone = "60002222", DateOfBirth = new DateOnly(1992, 7, 25) },
            new Patient { Id = 3, FirstName = "Yousef", LastName = "Karim", Phone = "90003333", DateOfBirth = new DateOnly(1978, 11, 4) },
            new Patient { Id = 4, FirstName = "Noura", LastName = "Fahad", Phone = "55004444", DateOfBirth = new DateOnly(2001, 1, 18) });
    }
}
