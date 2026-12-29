namespace ClinicBooking.Appointments;

public record ClinicHoursDto(List<string> Times, List<int> OpenDays, int SlotMinutes, DateOnly LastDay);
