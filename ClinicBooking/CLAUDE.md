# Clinic Appointment Booking

Take-home assessment for a junior developer role. A clinic receptionist books appointments with doctors. There is no patient or doctor login.

## How to work with me

- Keep answers short and direct.
- Never write code comments.
- I must explain every line I submit, so keep code simple and explain it when you add it, including how it works in memory.
- Show the best practice and why.
- Work on one feature at a time. Say your plan and wait for my OK before writing code.
- Do not add libraries, patterns or features that are not listed here without asking.
- Do not commit or push unless I ask.
- After each feature, remind me to add what we did to `AI_USAGE.md`.

## Stack

- Backend: ASP.NET Core Web API, .NET 10, EF Core
- Database: SQLite in a file (`Data Source=clinic.db`), `EnsureCreated`, no migrations. After a change in the tables or the sample data, delete `clinic.db`
- Frontend: Angular (latest, 21 or later), standalone components, signals, Reactive Forms, Angular Material
- Phone numbers: `libphonenumber-csharp` in the backend, `libphonenumber-js` in the frontend
- Tests: xUnit for the backend, Vitest for the frontend

I know React and I am new to Angular, so compare Angular ideas to React when you explain them.

## Architecture

- Vertical slices: folders by feature (`Doctors`, `Patients`, `Appointments`), in both backend and frontend
- Each feature is built DB, then API, then UI
- Business rules live in `BookingService`, not in controllers
- Use DTOs in the API, never expose entities
- No MediatR, no CQRS, no generic repository, no TDD

## Data

| Table | Columns |
|---|---|
| Doctors | Id, Name, NameArabic, Specialty, SpecialtyArabic |
| Patients | Id, FirstName, SecondName, LastName, FullName (computed), Country, Phone, DateOfBirth |
| Appointments | Id, DoctorId, PatientId, StartsAt, IsCancelled, HasAttended |

- Doctors are seeded at startup
- `DateOfBirth` is `DateOnly`
- Unique index on `DoctorId` + `StartsAt`, only where `IsCancelled = 0`
- Cancel sets `IsCancelled = true`, it does not delete the row

## Booking rules

1. An appointment is 30 minutes and starts on the hour or half hour
2. Working hours are 8:00 to 16:00, Sunday to Thursday (16 slots, last starts 15:30)
3. A doctor cannot have two appointments at the same time
4. A time in the past, or more than 2 months ahead, cannot be booked
5. Cancelling frees the slot
6. A finished or attended appointment cannot be cancelled
7. Attended can be set from the day of the appointment
8. A patient with appointments cannot be removed

Use Kuwait clinic time and inject `TimeProvider` so tests can control "now". The frontend sends `startsAt` as `2026-12-27T10:30:00`, with no `Z` and no UTC conversion.

## Endpoints

| Method | Route |
|---|---|
| GET | /doctors |
| GET, POST | /patients |
| DELETE | /patients/{id} |
| GET | /appointments?doctorId=&date= |
| GET | /appointments/all?from=&to= |
| GET | /appointments/hours |
| POST | /appointments |
| DELETE | /appointments/{id} |
| PUT | /appointments/{id}/attended |

## Errors

Return `ProblemDetails` with a clear message.

- `400`: invalid input or a broken booking rule
- `404`: unknown doctor, patient or appointment
- `409`: slot already booked
- `201` on create, `204` on cancel

## Validation

The frontend rules must match the backend: name required, phone required and in a valid format, date of birth not in the future. Write the chosen phone format in the README.

## User flow

Everything is on one page, in English and Arabic.

1. Pick a profession, or search for a doctor
2. Pick a day: today, the next 4 open days, or a day in the next 2 months in the calendar. A blue bar shows how full each day is
3. The clock shows how many doctors are free at each time. Full and past times are gray
4. Click a time, and change the doctor if needed
5. Pick a patient, or add a new one
6. Press Book
7. Green toast on success, red toast with the backend message on failure
8. The Appointments pop-up has a Cancel button on each row
9. The Analytics pop-up shows how full the clinic is and exports a CSV file

## Order of work

1. Setup
2. Doctors
3. Patients
4. View slots
5. Book appointment, with unit tests for every booking rule and edge case
6. List and cancel
7. Docs: README (how to run, choices, improvements), AI_USAGE, diagram
8. Optional, only if there is time: SQLite file mode, Swagger, Docker Compose
