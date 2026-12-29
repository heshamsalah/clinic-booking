# AI Usage

Tools: Claude Code, inside JetBrains Rider, and Claude Design for the UI design.

I wrote the spec in `CLAUDE.md`. The AI works on one part at a time and waits for my OK before changing code.

## How I work

**Plan > Implement > Review**, for each part:

| Step | What the AI does | What I do |
|---|---|---|
| Plan | Suggests a plan | Decide what to build, then approve or change the plan |
| Implement | Writes the code and tests it | Answer its questions and make the decisions |
| Review | Explains the code and fixes what I find | Read the code, try the app, ask questions and ask for changes |

Each part below says what the AI did and what I did.

## Setup, part 1: SQLite database

**What the AI did**

- Suggested the plan
- Connected the app to an in-memory SQLite database, and kept one connection open so the data stays while the app runs
- Created the tables at startup with `EnsureCreated`
- Checked that the app builds and runs, and explained the changes to me

**What I did**

- Wrote the spec and approved the change
- Reviewed the connection string and the `DbContext` line by line

## Setup, part 2: API 

**What the AI did**

- Turned on controllers
- Returned all errors in one format with `ProblemDetails`
- Registered `TimeProvider` so tests can control the time
- Checked that the app runs

**What I did**

- Approved the plan and reviewed the changes

## Doctors (backend)

**What the AI did**

- Added the `Doctors` table with 4 sample doctors
- Added `GET /doctors` and tested it

**What I did**

- Asked for action results in the endpoints, and we chose `ActionResult<T>`
- Asked to move the queries out of the controller, which gave us `DoctorService`
- Checked the endpoint in Swagger

## Patients (backend)

**What the AI did**

- Added the `Patients` table
- Added `GET /patients` and `POST /patients`
- Suggested the 8-digit phone format, and added validation for name, phone and date of birth
- Tested valid and invalid patients

**What I did**

- Approved the plan and the phone format

## Appointments, part 1: view a day (backend)

**What the AI did**

- Added the `Appointments` table
- Added a unique index so a doctor cannot be booked twice at the same time
- Added `GET /appointments`, and tested it with valid, missing and unknown values

**What I did**

- Approved the plan

## Appointments, part 2: booking (backend)

**What the AI did**

- Added `POST /appointments` with all the booking rules in `BookingService`
- Suggested and added a rule that a patient cannot have two appointments at the same time
- Fixed the `doctorId` field in Swagger, which was treated as empty
- Tested each rule, and sent 6 bookings for one slot at the same moment: 1 was booked and 5 got `409`

**What I did**

- Approved the plan and the patient rule
- Tried the endpoints in Swagger and found the `doctorId` problem

## Appointments, part 3: cancel (backend)

**What the AI did**

- Added `DELETE /appointments/{id}`, which marks the appointment as cancelled and frees the slot
- Tested cancelling, cancelling twice, an unknown id, and booking the freed slot again

**What I did**

- Approved the plan

## Unit tests for booking

**What the AI did**

- Wrote 24 xUnit test cases for the booking rules, double booking and cancelling, and ran them: all 24 pass
- Gave each test its own in-memory database and a fake clock with a fixed time

**What I did**

- Asked how the tests would work, then approved the plan
- Reviewed the tests line by line

## Angular setup

**What the AI did**

- Created an Angular 22 app in `ClinicWeb` with standalone components and Angular Material
- Connected it to the backend with a dev proxy: `/api` goes to port 5030
- Checked that it builds and loads doctors through the proxy

**What I did**

- Asked for the setup, and we kept the frontend and backend in one repository
- Checked the Angular version and structure

## Booking page and home page (frontend)

**What the AI did**

- Built the booking page: pick a doctor, a day and a time, choose or add a patient, then book
- Built the home page: next patients, doctors with free times, and the appointments list with Cancel
- Followed my design pixel by pixel, except for small changes: arrows to change the week, a date box on the home page, one width for both pages, and a logo
- Added green and red toasts, which show the message from the backend
- Added the patient phone to the appointments API, because the design shows it
- Tested the pages in a real browser: booking, conflicts, cancelling, phone size, and when the API is down

**What I did**

- Made the design system and the design of both pages with Claude Design
- Tried the app and asked for changes: a clear "Booked" label with Cancel, a toast instead of the browser popup, hover effects, and a nav bar that stays in the same place
- Asked what happens when two doctors have a patient at the same time. The home page showed only one, so we fixed it to show both
- Approved the "Finished" label for appointments that have ended

I am new to Angular, so the AI wrote most of the frontend code.

## Patients: sample data and validation

**What the AI did**

- Added 4 sample patients
- Suggested stricter rules for name and phone, and made the rules for name, phone and date of birth the same in Angular and in the API
- Blocked adding the same patient twice with a unique index
- Sent the same valid and invalid patients to the form and to the API, to check that both give the same answer
- Warned me that starting from 1950 refuses older patients

**What I did**

- Asked for the sample patients and for validation on both sides
- Chose the date of birth range and a simpler error message. The range first started from 1950, and was later changed to start from 1900
- Asked what happens when two patients have the same name

## Clear errors for wrong value types

**What the AI did**

- Found the cause: a wrong type, like `"doctorId": "x"`, showed an internal .NET message
- Found the same problem in `fullName`, `phone` and broken JSON
- Wrote the fix, `InvalidJsonErrors`, so each field has a clear message
- Added 13 test cases for it. With the 24 booking test cases, there are 37 in total, and all 37 pass

**What I did**

- Found the problem, and wrote the messages and the rules for the fix

## Docker

**What the AI did**

- Suggested the plan
- Added a Dockerfile for the backend and one for the frontend
- Used nginx to send the Angular files and pass `/api` to the backend
- Added `docker-compose.yml`, so one command starts both
- Ran the app in Docker and tested both pages, a booking and a double booking

**What I did**

- Decided to add Docker, and asked for one Dockerfile for each side and for the compose file
- Asked what nginx does and why we need it

## More doctors and a database file

**What the AI did**

- Added 20 doctors, so there are 24 in 11 professions
- Moved SQLite from memory to a file, `clinic.db`, and gave Docker a volume so the data stays after a restart
- Made about 120 sample patients and many sample appointments to test the design, then removed them
- Sent several bookings for one slot at the same moment to the file database: only one was booked

**What I did**

- Asked for 20 more doctors and for the data to be stored in SQLite
- Decided that the working hours live only in the backend. Angular reads them from `GET /appointments/hours`
- Decided in the end to keep only 4 doctors and 4 patients in the app
- Said that the clinic could have 100 doctors or more, so the design has to work with many

## New design: one page with a clock

**What the AI did**

- Made pictures of many designs for me to choose from
- Built the one I chose: a clock that shows how many doctors are free at each time, with pop-ups for the appointments and the calendar
- Put the shared data in one place, `ClinicStore`, and removed the old booking and home pages
- Asked a new AI judge to score the design in each round, then fixed the problems it found
- Drew the logo

**What I did**

- Did not accept the first designs: one clock looked like a car meter, and I did not like its colors
- Chose the glass theme and the clock with the free numbers
- Decided on one page without scrolling, doctors sorted by profession, the Appointments button in the top middle, and today with the next 4 days
- Found that the right panel was cut off on my screen
- Asked for a blue bar that shows how full each day is, and for a calendar of 2 months
- Chose the Amiri font, and asked for a real logo and for the scoring rounds

## Search, names and phone numbers

**What the AI did**

- Added one search for doctors and patients, by name or phone
- Added a country list with flags and codes
- Explained how apps check phone numbers, then added Google's phone rules on both sides
- Compared Angular and the backend with 2,205 numbers from 245 countries and regions: no differences
- Split the name into first, second (optional) and last name, in the form, the API and the database

**What I did**

- Asked for a searchable patient list, for phone numbers from all countries, and for separate name fields
- Asked how apps check the numbers of each country, and decided to add the library

## Arabic, dark mode and analytics

**What the AI did**

- Added Arabic from right to left, with Arabic digits, and translated the messages from the API
- Added dark mode
- Added `GET /appointments/all`, and the analytics pop-up with charts and a CSV file

**What I did**

- Asked for Arabic and English, dark mode, analytics and the CSV export
- Asked for Arabic digits in the Arabic version

## Attended, removing patients and a bug hunt

**What the AI did**

- Used the app like a receptionist and sent wrong requests to the API, to look for bugs
- Fixed what it found: a finished appointment could be cancelled, passed hours counted as full, a double click on Book showed an error, a busy patient could still press Book, two spaces in a name made a second patient, and one extreme date gave a 500 error
- Found that the API accepted bookings in the year 2099
- Added the Attended button and removing a patient, with their rules in the API

**What I did**

- Asked the AI to use the app and check for bugs and wrong logic
- Asked to mark a patient as attended, and to remove a patient
- Decided on a limit of 2 months ahead for bookings

## More tests

**What the AI did**

- Added backend tests for patients, phone rules and clinic hours: 115 in total, and all 115 pass
- Added 63 frontend tests for dates, digits, search, countries, validation and analytics: all 63 pass
- Clicked through the page with a script in a real browser: booking, cancelling, a new patient, search, calendar and CSV

**What I did**

- Asked the AI to do the suggested improvements, and the tests were one of them
