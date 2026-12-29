using ClinicBooking.Appointments;

namespace ClinicBooking.Tests;

public class ClinicHoursTests
{
    [Fact]
    public void GetStartTimes_CoversTheWholeDayInHalfHours()
    {
        var times = ClinicHours.GetStartTimes();

        Assert.Equal(16, times.Count);
        Assert.Equal(new TimeSpan(8, 0, 0), times.First());
        Assert.Equal(new TimeSpan(15, 30, 0), times.Last());
    }

    [Fact]
    public void GetOpenDays_IsSundayToThursday()
    {
        Assert.Equal(
            [DayOfWeek.Sunday, DayOfWeek.Monday, DayOfWeek.Tuesday, DayOfWeek.Wednesday, DayOfWeek.Thursday],
            ClinicHours.GetOpenDays());
    }

    [Theory]
    [InlineData(DayOfWeek.Sunday, true)]
    [InlineData(DayOfWeek.Thursday, true)]
    [InlineData(DayOfWeek.Friday, false)]
    [InlineData(DayOfWeek.Saturday, false)]
    public void IsOpenOn_SundayToThursday(DayOfWeek day, bool expected)
    {
        Assert.Equal(expected, ClinicHours.IsOpenOn(day));
    }
}
