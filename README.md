# Clinic Booking

A receptionist books patient appointments with doctors.

**Status:** the backend is done. The Angular app is next.

## Run

You need the .NET 10 SDK. There is no database to install.

```bash
dotnet run --project ClinicBooking
```

Open http://localhost:5030/swagger

## Test

```bash
dotnet test
```

## Endpoints

| Method | Route | What it does |
|---|---|---|
| GET | /doctors | List doctors |
| GET | /patients | List patients |
| POST | /patients | Add a patient |
| GET | /appointments?doctorId=&date= | A doctor's appointments for one day |
| POST | /appointments | Book |
| DELETE | /appointments/{id} | Cancel |

## Rules

- Appointments are 30 minutes, 8:00 to 16:00, Sunday to Thursday, Kuwait time
- No booking in the past
- A doctor or a patient cannot have two appointments at the same time
- Cancelling frees the slot
- Phone numbers are exactly 8 digits, like `51234567`

## Choices

- **SQLite in memory:** runs with no setup, but data is lost on restart
- **Folders by feature:** `Doctors`, `Patients`, `Appointments`
- **Services:** controllers stay small, and the booking rules live in `BookingService`
- **Unique indexes:** the database blocks double booking, even when two people book at the same moment

## Possible improvements

- Save the data to a file
- Add a login for the receptionist
- Let the receptionist move an appointment to another time

How AI was used: [AI_USAGE.md](ClinicBooking/AI_USAGE.md)
