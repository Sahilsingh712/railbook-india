# Railway Ticket Booking System (JavaScript Demo)

An IRCTC-style railway ticket booking system built in plain **JavaScript**:
Node.js backend + HTML/CSS/JavaScript frontend. No npm install needed.

> Demo / practice system only — no real IRCTC ticket, payment or login.
> Book real tickets only on irctc.co.in.

## Run in VS Code

1. Open this `vscode-bundle` folder in VS Code.
2. Open the terminal (Terminal → New Terminal).
3. Run:

```bash
node server.js
```

4. Open http://localhost:3000 in your browser.

Requires Node.js (you have v24 — perfect). Stop the server with `Ctrl + C`.

## Features

- Train search by From / To station, date, quota (General, Tatkal, Premium
  Tatkal, Ladies, Senior Citizen) with swap button
- All booking classes: SL, 3E, 3A, 2A, 1A, CC, EC (where the train has them)
- Availability with colour coding: green Available, orange RAC, red Waitlist
- Fare Enquiry section with full fare breakup (base fare, reservation charge, superfast charge, Tatkal charge, GST, convenience fee, total) and fare on every class
- Passenger details with berth preference
- Demo payment: UPI / Card / Net Banking with fare breakup
  (ticket fare + convenience fee + GST) — use test details only
- PNR generation, PNR status enquiry, My Bookings, cancel with refund
- AI assistant: type "Vadodara to Delhi tomorrow sleeper" in plain language
- Login ID interface: Login (User ID + Password + Captcha), Register with
  unique User ID availability check, Forgot Password, demo account
  (User ID `gaurav123` / Password `railbook123`); booking requires login and
  My Bookings are tied to your User ID
- Anti-bot Tatkal protection: captcha, failed-attempt ID block,
  one active Tatkal booking per user per date

## Files

- `server.js` — Node.js backend (API + static file server, built-in modules only)
- `data.js` — stations, trains and fare data
- `public/index.html` — page structure
- `public/style.css` — styling
- `public/app.js` — frontend logic

Bookings are kept in memory, so restarting the server clears them.
