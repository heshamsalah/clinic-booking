namespace ClinicBooking.Appointments;

public static class ClinicHours
{
    public static readonly TimeSpan OpensAt = TimeSpan.FromHours(8);
    public static readonly TimeSpan ClosesAt = TimeSpan.FromHours(16);
    public static readonly TimeSpan SlotLength = TimeSpan.FromMinutes(30);

    public const int MonthsAhead = 2;

    public static List<TimeSpan> GetStartTimes()
    {
        var times = new List<TimeSpan>();

        for (var time = OpensAt; time < ClosesAt; time += SlotLength)
        {
            times.Add(time);
        }

        return times;
    }

    public static List<DayOfWeek> GetOpenDays()
    {
        return Enum.GetValues<DayOfWeek>().Where(IsOpenOn).ToList();
    }

    public static bool IsOpenOn(DayOfWeek day)
    {
        return day is not (DayOfWeek.Friday or DayOfWeek.Saturday);
    }
}
