using ClinicBooking.Data;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace ClinicBooking.Appointments;

public class BookingService(ClinicBookingDbContext db, TimeProvider timeProvider)
{
    private const int UniqueConstraintError = 2067;
    private static readonly TimeSpan SlotLength = TimeSpan.FromMinutes(30);
    private static readonly TimeSpan OpensAt = TimeSpan.FromHours(8);
    private static readonly TimeSpan ClosesAt = TimeSpan.FromHours(16);

    public async Task<bool> DoctorExists(int doctorId)
    {
        return await db.Doctors.AnyAsync(doctor => doctor.Id == doctorId);
    }

    public async Task<List<AppointmentDto>> GetAppointments(int doctorId, DateOnly date)
    {
        return await db.Appointments
            .Where(appointment => appointment.DoctorId == doctorId)
            .Where(appointment => DateOnly.FromDateTime(appointment.StartsAt) == date)
            .Where(appointment => !appointment.IsCancelled)
            .OrderBy(appointment => appointment.StartsAt)
            .Select(appointment => new AppointmentDto(
                appointment.Id,
                appointment.DoctorId,
                appointment.PatientId,
                appointment.Patient.FullName,
                appointment.Patient.Phone,
                appointment.StartsAt))
            .ToListAsync();
    }

    public async Task<BookingResult> Book(BookAppointmentRequest request)
    {
        var doctorId = request.DoctorId!.Value;
        var patientId = request.PatientId!.Value;
        var startsAt = request.StartsAt!.Value;

        var timeProblem = FindTimeProblem(startsAt);
        if (timeProblem is not null)
        {
            return BookingResult.Fail(BookingError.Invalid, timeProblem);
        }

        if (!await DoctorExists(doctorId))
        {
            return BookingResult.Fail(BookingError.NotFound, "Doctor not found.");
        }

        var patient = await db.Patients.FindAsync(patientId);
        if (patient is null)
        {
            return BookingResult.Fail(BookingError.NotFound, "Patient not found.");
        }

        var activeAtThisTime = db.Appointments
            .Where(appointment => appointment.StartsAt == startsAt && !appointment.IsCancelled);

        if (await activeAtThisTime.AnyAsync(appointment => appointment.DoctorId == doctorId))
        {
            return BookingResult.Fail(BookingError.Conflict, "This slot is already booked.");
        }

        if (await activeAtThisTime.AnyAsync(appointment => appointment.PatientId == patientId))
        {
            return BookingResult.Fail(BookingError.Conflict, "This patient already has an appointment at this time.");
        }

        var newAppointment = new Appointment
        {
            DoctorId = doctorId,
            PatientId = patientId,
            StartsAt = startsAt
        };

        db.Appointments.Add(newAppointment);

        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException exception)
            when (exception.InnerException is SqliteException { SqliteExtendedErrorCode: UniqueConstraintError })
        {
            return BookingResult.Fail(BookingError.Conflict, "This time was just booked.");
        }

        return BookingResult.Success(new AppointmentDto(
            newAppointment.Id,
            doctorId,
            patientId,
            patient.FullName,
            patient.Phone,
            startsAt));
    }

    public async Task<bool> Cancel(int id)
    {
        var appointment = await db.Appointments
            .FirstOrDefaultAsync(appointment => appointment.Id == id && !appointment.IsCancelled);

        if (appointment is null)
        {
            return false;
        }

        appointment.IsCancelled = true;
        await db.SaveChangesAsync();

        return true;
    }

    private string? FindTimeProblem(DateTime startsAt)
    {
        if (startsAt.Kind != DateTimeKind.Unspecified)
        {
            return "Send the start time as Kuwait time, without a time zone.";
        }

        if (startsAt.TimeOfDay.Ticks % SlotLength.Ticks != 0)
        {
            return "Appointments must start on the hour or half hour.";
        }

        if (startsAt.DayOfWeek is DayOfWeek.Friday or DayOfWeek.Saturday)
        {
            return "The clinic is closed on Friday and Saturday.";
        }

        if (startsAt.TimeOfDay < OpensAt || startsAt.TimeOfDay >= ClosesAt)
        {
            return "The clinic is open from 8:00 to 16:00.";
        }

        if (startsAt < timeProvider.GetKuwaitNow())
        {
            return "You cannot book a time in the past.";
        }

        return null;
    }
}
