# Roadmap

Not built yet. Ordered by value.

1. **Google Calendar for visits** (next):
   - Sign in with Google already exists; request the extra `calendar.events` scope only when the user turns sync on (incremental authorization).
   - On create/edit/delete of a `DoctorVisit`, mirror it to the user's calendar and store the Google `eventId` on the visit.
   - Reminders: Google Calendar sends e-mail and mobile (Google Calendar app) notifications from the event's `reminders.overrides` (e.g. e-mail 1 day before, popup 2 hours before), so Labnote needs no mail server or push service of its own.
   - Later, optional: our own e-mail reminders (a scheduled job and an SMTP provider) and Web Push for people without Google.
2. **PDF import**: `pdfjs-dist` text extraction, then the text parser.
3. **Result reminders**: "repeat vitamin D in 3 months" as a visit-like entry with the same calendar sync.
4. **Sharing a report link** with a doctor (signed, expiring JWT from the existing `jwt` plugin) instead of printing.
