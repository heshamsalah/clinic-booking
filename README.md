# Clinic Booking

A receptionist books patient appointments with doctors, on one page.

1. Pick a profession and a day. The blue bar shows how full each day is
2. Pick a time on the clock. The number on each time is how many doctors are free
3. Pick a patient, or add a new one with **+**
4. Press **Book**

**Appointments** shows the bookings of the day, with search, Attended and Cancel. **Analytics** shows how full the clinic is and exports a CSV file. The page also has a dark mode and an Arabic version.

## Run

You need the .NET 10 SDK and Node.js. There is no database to install.

1. Start the backend:

```bash
dotnet run --project ClinicBooking --launch-profile http
```

2. Start the frontend in a second terminal:

```bash
cd ClinicWeb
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

```bash
cd ClinicWeb
npm test
```

## Endpoints

| Method | Route | What it does |
|---|---|---|
| GET | /doctors | List doctors |
| GET | /patients | List patients |
| POST | /patients | Add a patient |
| DELETE | /patients/{id} | Remove a patient who has no appointments |
| GET | /appointments?doctorId=&date= | A doctor's appointments for one day |
| GET | /appointments/all?from=&to= | All appointments, up to 31 days, with the cancelled ones |
| GET | /appointments/hours | The clinic's working hours: start times, open days, slot length and the last day for booking |
| POST | /appointments | Book |
| DELETE | /appointments/{id} | Cancel |
| PUT | /appointments/{id}/attended | Mark that the patient came, or undo it. The body is `true` or `false` |

## Rules

- Appointments are 30 minutes, 8:00 to 16:00, Sunday to Thursday, Kuwait time
- No booking in the past, or more than 2 months ahead
- A doctor or a patient cannot have two appointments at the same time
- Cancelling frees the slot. A finished or attended appointment cannot be cancelled
- A patient can be marked as attended from the day of the appointment
- A patient who has appointments, even cancelled ones, cannot be removed
- Patient name: first name, second name (optional) and last name. No numbers or symbols, up to 50 characters each
- Patient phone: a country and a number
  - Checked with the real rules of the chosen country, like `51234567` for Kuwait
  - Spaces, a first 0 and the country key are accepted. Only the number inside the country is saved
- Patient date of birth: from 1900 to today
- The same patient (name, country, phone and date of birth) cannot be added twice

## Architecture

![The browser talks to Nginx, which sends the Angular page and passes /api to the .NET API. The API saves to SQLite.](Docs/architecture.png)

- **Nginx** sends the Angular files to the browser, and passes every `/api` call to the backend
- **The .NET API** checks the booking rules and saves with EF Core
- **SQLite** is one file in a Docker volume, so the data is still there after a restart

## Database

![Doctors and Patients each have many Appointments.](Docs/database.png)

- A doctor and a patient can each have many appointments
- Cancelling does not delete the row. It sets `IsCancelled`, so the time is free again
- The unique rules under the tables are indexes, so the database itself blocks a double booking

Both diagrams are also in [clinic-diagrams.pdf](Docs/clinic-diagrams.pdf).

## Choices

- **SQLite in a file:** there is no database server to install, and the data is still there after a restart. The app creates `ClinicBooking/clinic.db` when it starts, and Docker keeps its own copy in a volume. To start again with the sample data, stop the app and delete `clinic.db`
- **Folders by feature:** `Doctors`, `Patients`, `Appointments`
- **Services:** controllers stay small, and the booking rules live in `BookingService`
- **Unique indexes:** the database blocks double booking, even when two people book at the same moment
- **Working hours in one place:** `ClinicHours` in the backend. Angular reads them from the API, so changing the hours means changing one file
- **Phone numbers:** Google's phone rules, with `libphonenumber-js` in Angular and `libphonenumber-csharp` in the backend, so both sides give the same answer
- **One store in Angular:** `ClinicStore` keeps the chosen day, time, doctor and patient in signals, so every part of the page shows the same thing
- **No component library for the design:** the clock, pop-ups and lists are plain HTML, CSS and SVG. Angular Material is only used for the messages at the bottom
- **Sample data:** a new database has 4 doctors, 4 patients and no appointments

## What I would improve with more time

- **Login:** anyone who opens the page can book and cancel. I would add receptionist accounts and save who did what
- **Migrations:** the app uses `EnsureCreated`, so a change in the tables needs a new database file. EF Core migrations would keep the data
- **Search in the API:** the page loads all patients at once. With thousands of patients, the API should search and send one page at a time
- **Live updates:** two receptionists do not see each other's bookings until the page loads again. The API blocks a double booking, but SignalR would show the change at once
- **Doctor schedules:** all doctors have the same hours. Holidays, days off and lunch breaks are missing
- **Phone check by code:** the app knows that a number can exist, not that it belongs to the patient. An SMS code would prove it
- **Move an appointment:** today you cancel it and book again
- **Browser tests in the repository:** the unit tests do not click through the page

## Fonts

All fonts are in `ClinicWeb/public/fonts`, so the page does not need the internet.

- [Playfair Display](https://github.com/clauseggers/Playfair-Display) and [Amiri](https://github.com/aliftype/amiri): SIL Open Font License
- [Twemoji Country Flags](https://github.com/talkjs/country-flag-emoji-polyfill): flag pictures from Twitter's Twemoji, CC-BY 4.0. Windows has no flag emoji of its own

How AI was used: [AI_USAGE.md](AI_USAGE.md)
