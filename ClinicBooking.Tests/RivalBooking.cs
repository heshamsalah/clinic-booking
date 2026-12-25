using ClinicBooking.Appointments;
using ClinicBooking.Data;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace ClinicBooking.Tests;

public class RivalBooking(ClinicBookingDbContext rivalDb, Appointment rival) : SaveChangesInterceptor
{
    public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData eventData,
        InterceptionResult<int> result,
        CancellationToken cancellationToken = default)
    {
        rivalDb.Appointments.Add(rival);
        await rivalDb.SaveChangesAsync(cancellationToken);

        return result;
    }
}
