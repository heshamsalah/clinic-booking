# Clinic Booking

A receptionist books patient appointments with doctors.

## Run

You need the .NET 10 SDK and Node.js. There is no database to install.

1. Start the backend:

```bash
dotnet run --project ClinicBooking --launch-profile http
```

2. Start the frontend in a second terminal:

```bash
cd clinic-web
npm install
npm start
```

Open http://localhost:4200 for the app, or http://localhost:5030/swagger for the API.

### With Docker

You only need Docker:

```bash
docker compose up --build
```

Open http://localhost:8081. Swagger is not available here, only in the normal run.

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
- Patient name: letters only, 2 to 100 characters
- Patient phone: exactly 8 digits, like `51234567`, starting with 2, 4, 5, 6 or 9
- Patient date of birth: from 1900 to today
- The same patient (name, phone and date of birth) cannot be added twice

## Diagram

The diagrams are in [clinic-diagrams.pdf](docs/clinic-diagrams.pdf).

## Choices

- **SQLite in memory:** runs with no setup, but data is lost on restart
- **Folders by feature:** `Doctors`, `Patients`, `Appointments`
- **Services:** controllers stay small, and the booking rules live in `BookingService`
- **Unique indexes:** the database blocks double booking, even when two people book at the same moment

## Possible improvements

- Save the data to a file
- Search patients by name or phone
- Mark if the patient attended
- Add a login for the receptionist
- Let the receptionist move an appointment to another time

How AI was used: [AI_USAGE.md](AI_USAGE.md)
