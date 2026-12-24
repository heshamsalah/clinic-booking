namespace ClinicBooking;

public static class KuwaitTime
{
    private static readonly TimeZoneInfo Zone = TimeZoneInfo.FindSystemTimeZoneById("Asia/Kuwait");

    public static DateTime GetKuwaitNow(this TimeProvider timeProvider)
    {
        return TimeZoneInfo.ConvertTime(timeProvider.GetUtcNow(), Zone).DateTime;
    }
}
