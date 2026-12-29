using ClinicBooking.Data;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace ClinicBooking.Appointments;

public class BookingService(ClinicBookingDbContext db, TimeProvider timeProvider)
{
    private const int UniqueConstraintError = 2067;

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
                appointment.Patient.Country,
                appointment.Patient.Phone,
                appointment.StartsAt,
                appointment.IsCancelled,
                appointment.HasAttended))
            .ToListAsync();
    }

    public async Task<List<AppointmentDto>> GetAllAppointments(DateOnly from, DateOnly to)
    {
        var start = from.ToDateTime(TimeOnly.MinValue);
        var end = to.ToDateTime(TimeOnly.MaxValue);

        return await db.Appointments
            .Where(appointment => appointment.StartsAt >= start && appointment.StartsAt <= end)
            .OrderBy(appointment => appointment.StartsAt)
            .ThenBy(appointment => appointment.DoctorId)
            .Select(appointment => new AppointmentDto(
                appointment.Id,
                appointment.DoctorId,
                appointment.PatientId,
                appointment.Patient.FullName,
                appointment.Patient.Country,
                appointment.Patient.Phone,
                appointment.StartsAt,
                appointment.IsCancelled,
                appointment.HasAttended))
            .ToListAsync();
    }

    public DateOnly GetLastBookingDay()
    {
        return DateOnly.FromDateTime(timeProvider.GetKuwaitNow()).AddMonths(ClinicHours.MonthsAhead);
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
            patient.Country,
            patient.Phone,
            startsAt,
            newAppointment.IsCancelled,
            newAppointment.HasAttended));
    }

    public async Task<BookingResult> Cancel(int id)
    {
        var appointment = await FindActive(id);
        if (appointment is null)
        {
            return BookingResult.Fail(BookingError.NotFound, "Appointment not found.");
        }

        if (appointment.HasAttended)
        {
            return BookingResult.Fail(BookingError.Invalid, "The patient attended, so it cannot be cancelled.");
        }

        if (appointment.StartsAt + ClinicHours.SlotLength <= timeProvider.GetKuwaitNow())
        {
            return BookingResult.Fail(BookingError.Invalid, "A finished appointment cannot be cancelled.");
        }

        appointment.IsCancelled = true;
        await db.SaveChangesAsync();

        return BookingResult.Success();
    }

    public async Task<BookingResult> SetAttended(int id, bool hasAttended)
    {
        var appointment = await FindActive(id);
        if (appointment is null)
        {
            return BookingResult.Fail(BookingError.NotFound, "Appointment not found.");
        }

        if (appointment.StartsAt.Date > timeProvider.GetKuwaitNow().Date)
        {
            return BookingResult.Fail(BookingError.Invalid, "The day of this appointment has not come yet.");
        }

        appointment.HasAttended = hasAttended;
        await db.SaveChangesAsync();

        return BookingResult.Success();
    }

    private async Task<Appointment?> FindActive(int id)
    {
        return await db.Appointments
            .FirstOrDefaultAsync(appointment => appointment.Id == id && !appointment.IsCancelled);
    }

    private string? FindTimeProblem(DateTime startsAt)
    {
        if (startsAt.Kind != DateTimeKind.Unspecified)
        {
            return "Send the start time as Kuwait time, without a time zone.";
        }

        if (startsAt.TimeOfDay.Ticks % ClinicHours.SlotLength.Ticks != 0)
        {
            return "Appointments must start on the hour or half hour.";
        }

        if (!ClinicHours.IsOpenOn(startsAt.DayOfWeek))
        {
            return "The clinic is closed on Friday and Saturday.";
        }

        if (startsAt.TimeOfDay < ClinicHours.OpensAt || startsAt.TimeOfDay >= ClinicHours.ClosesAt)
        {
            return $"The clinic is open from {ClinicHours.OpensAt:h\\:mm} to {ClinicHours.ClosesAt:h\\:mm}.";
        }

        if (startsAt < timeProvider.GetKuwaitNow())
        {
            return "You cannot book a time in the past.";
        }

        if (DateOnly.FromDateTime(startsAt) > GetLastBookingDay())
        {
            return $"You can only book up to {ClinicHours.MonthsAhead} months ahead.";
        }

        return null;
    }
}
