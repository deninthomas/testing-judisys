# JudiSys

Judicial case management system with five roles: Admin, Petitioner, Advocate, Court Office and Judge.
Built with Next.js, React and TypeScript.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000. Node 20.9 or later is needed.

## Deploy to Vercel

Import the repository in Vercel and deploy. The framework is detected as Next.js, and no environment
variables or database are needed.

## Where data is kept

- `data/seed.json` holds the sample data. It is copied into the browser's local storage on first visit.
- Everything entered after that, uploads included, stays in that browser. Two people, or two browsers,
  do not see each other's changes. To follow a case through several roles, use one browser and log in
  as each role in turn.
- A browser allows about 5 MB in total. Large photos are made smaller before saving; other files can be
  up to 800 KB.
- "Reset sample data" at the bottom of the home page restores the original data.
- This is a test build. Passwords set in the app are stored as plain text in the browser, so do not
  enter real ones, and do not upload real identity documents.
- Sample account logins are shared separately.

## How it should behave

Rules used where the requirements document leaves the detail open:

- A petitioner can log in only after the admin approves the registration. Advocates and court offices
  can log in as soon as they register. Judges are added by a court office.
- An email can be used once per role, whatever its letter case. Passwords need at least 8 characters
  with a letter and a number, and are case sensitive.
- Phone numbers have 10 digits, Aadhaar numbers 12 and pin codes 6.
- An advocate must be at least 21 years old and a judge at least 25.
- A petitioner chooses an advocate of the same type as the case. Filing dates cannot be in the future.
- Identification is a PDF, JPG or PNG file.
- Case counts for an advocate include accepted cases only. Dashboard counts include every case.
- A petitioner sees only their own cases and is notified of every rejection.
- Chat works only after the advocate accepts the case.
- Evidence cannot be submitted before the date it was created.
- A judge cannot have two hearings at the same date and time. Inactive judges cannot log in or be
  scheduled. Closed cases take no new hearings.
- Dates are shown as DD/MM/YYYY, and lists of dates are in date order.

Fields added to the requirements because the flow needs them: password on advocate registration, type of
advocate, pin code on petitioner registration, and time on judge scheduling.


Prod Fix 1
