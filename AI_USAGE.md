# AI Usage

Tools: Claude Code and Claude Design.

I wrote the spec in `CLAUDE.md`. For each part, the AI suggested a plan, I approved or changed it, the AI wrote the code, and I reviewed it and tried the app.

## Backend

**What the AI did**

- Built the API: doctors, patients and appointments, with SQLite and EF Core
- Put the booking rules in `BookingService`, and blocked double booking with unique indexes
- Added clear error messages

**What I did**

- Wrote the spec and approved each plan
- Asked to move the queries out of the controllers into services
- Found the `doctorId` problem in Swagger and the unclear .NET error messages
- Decided that the working hours live only in the backend, and that bookings are limited to 2 months ahead

## Frontend

**What the AI did**

- Built the first version from my design, then the new one-page version
- Made pictures of many designs for me to choose from
- Added search, Arabic, dark mode, analytics and the CSV file
- Added an interceptor that shows the error message when a save fails, instead of repeating the code in 4 files

**What I did**

- Made the first design with Claude Design
- Refused the designs I did not like, and chose the glass theme and the clock with the number of free doctors
- Decided on one page without scrolling, doctors by profession, the calendar and the blue bars
- Chose the font, and asked for Arabic digits and a logo
- Found display problems, like the cut-off panel on my screen
- Asked about interceptors, and approved using one for the error messages

## Patients

**What the AI did**

- Added the checks for name, phone and date of birth, the same in Angular and the API
- Added Google's phone rules for every country
- Added Attended and removing a patient

**What I did**

- Asked for separate name fields, phone numbers from all countries, Attended and removing a patient
- Chose the date of birth range, and decided to add the phone library

## Tests and Docker

**What the AI did**

- Wrote 115 backend tests and 63 frontend tests, and all pass
- Used the app in a real browser to look for bugs, and fixed the ones it found
- Added the Docker files, and tested the app in Docker

**What I did**

- Asked the AI to look for bugs and wrong logic
- Decided to add Docker, and ran the app in it
