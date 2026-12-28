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

Each part below says what we did, what the AI did, and what I did.

## Setup, part 1: SQLite database

**What we did**

- Connected the app to an in-memory SQLite database
- Kept one connection open so the data stays while the app runs
- Created the tables at startup with `EnsureCreated`

**What the AI did**

- Suggested the plan, edited the files, and checked that the app builds and runs
- Explained the changes to me

**What I did**

- Wrote the spec and approved the change
- Reviewed the connection string and the `DbContext` line by line

## Setup, part 2: API 

**What we did**

- Turned on controllers
- Returned all errors in one format with `ProblemDetails`
- Registered `TimeProvider` so tests can control the time

**What the AI did**

- Edited `Program.cs` and checked that the app runs

**What I did**

- Approved the plan and reviewed the changes

## Doctors (backend)

**What we did**

- Added the `Doctors` table with 4 sample doctors
- Added `GET /doctors`

**What the AI did**

- Wrote the code and tested the endpoint

**What I did**

- Asked for action results in the endpoints, and we chose `ActionResult<T>`
- Asked to move the queries out of the controller, which gave us `DoctorService`
- Checked the endpoint in Swagger

## Patients (backend)

**What we did**

- Added the `Patients` table
- Added `GET /patients` and `POST /patients`
- Added validation for name, phone and date of birth

**What the AI did**

- Suggested the 8-digit phone format, wrote the code, and tested valid and invalid patients

**What I did**

- Approved the plan and the phone format

## Appointments, part 1: view a day (backend)

**What we did**

- Added the `Appointments` table
- Added a unique index so a doctor cannot be booked twice at the same time
- Added `GET /appointments`

**What the AI did**

- Wrote the code and tested the endpoint with valid, missing and unknown values

**What I did**

- Approved the plan

## Appointments, part 2: booking (backend)

**What we did**

- Added `POST /appointments` with all the booking rules in `BookingService`
- Added a rule that a patient cannot have two appointments at the same time
- Fixed the `doctorId` field in Swagger, which was treated as empty

**What the AI did**

- Suggested the patient rule and wrote the code
- Tested each rule, and sent 6 bookings for one slot at the same moment: 1 was booked and 5 got `409`

**What I did**

- Approved the plan and the patient rule
- Tried the endpoints in Swagger and found the `doctorId` problem

## Appointments, part 3: cancel (backend)

**What we did**

- Added `DELETE /appointments/{id}`, which marks the appointment as cancelled and frees the slot

**What the AI did**

- Wrote the code, then tested cancelling, cancelling twice, an unknown id, and booking the freed slot again

**What I did**

- Approved the plan

## Unit tests for booking

**What we did**

- Added 24 xUnit test cases for the booking rules, double booking and cancelling
- Gave each test its own in-memory database and a fake clock with a fixed time

**What the AI did**

- Wrote the tests and ran them: all 24 pass

**What I did**

- Asked how the tests would work, then approved the plan
- Reviewed the tests line by line

## Angular setup

**What we did**

- Created an Angular 22 app in `clinic-web` with standalone components and Angular Material
- Connected it to the backend with a dev proxy: `/api` goes to port 5030

**What the AI did**

- Generated the project, wrote the setup, and checked that it builds and loads doctors through the proxy

**What I did**

- Asked for the setup, and we kept the frontend and backend in one repository
- Checked the Angular version and structure

## Booking page and home page (frontend)

**What we did**

- Built the booking page: pick a doctor, a day and a time, choose or add a patient, then book
- Built the home page: next patients, doctors with free times, and the appointments list with Cancel
- Added green and red toasts, which show the message from the backend
- Added the patient phone to the appointments API, because the design shows it
- Changed small parts of the design: arrows to change the week, a date box on the home page, one width for both pages, and a logo

**What the AI did**

- Implemented my design in Angular pixel by pixel, except for the small changes listed above
- Tested the pages in a real browser: booking, conflicts, cancelling, phone size, and when the API is down

**What I did**

- Made the design system and the design of both pages with Claude Design
- Tried the app and asked for changes: a clear "Booked" label with Cancel, a toast instead of the browser popup, hover effects, and a nav bar that stays in the same place
- Asked what happens when two doctors have a patient at the same time. The home page showed only one, so we fixed it to show both
- Approved the "Finished" label for appointments that have ended

I am new to Angular, so the AI wrote most of the frontend code.

## Patients: sample data and validation

**What we did**

- Added 4 sample patients
- Made the rules stricter for name, phone and date of birth, the same in Angular and in the API
- Blocked adding the same patient twice with a unique index

**What the AI did**

- Suggested the name and phone rules, and wrote the code
- Sent the same valid and invalid patients to the form and to the API, to check that both give the same answer
- Warned me that starting from 1950 refuses older patients

**What I did**

- Asked for the sample patients and for validation on both sides
- Chose the date of birth range and a simpler error message. The range first started from 1950, and was later changed to start from 1900
- Asked what happens when two patients have the same name

## Clear errors for wrong value types

**What we did**

- A wrong type, like `"doctorId": "x"`, showed an internal .NET message. Now each field has a clear message, from `InvalidJsonErrors`
- Added 13 test cases for `InvalidJsonErrors`. With the 24 booking test cases, there are 37 in total

**What the AI did**

- Found the cause, wrote the fix and the tests, and ran them: all 37 pass
- Found the same problem in `fullName`, `phone` and broken JSON

**What I did**

- Found the problem, and wrote the messages and the rules for the fix

## Docker

**What we did**

- Added a Dockerfile for the backend and one for the frontend
- Used nginx to send the Angular files and pass `/api` to the backend
- Added `docker-compose.yml`, so one command starts both

**What the AI did**

- Suggested the plan and wrote the files
- Ran the app in Docker and tested both pages, a booking and a double booking

**What I did**

- Decided to add Docker, and asked for one Dockerfile for each side and for the compose file
- Asked what nginx does and why we need it
