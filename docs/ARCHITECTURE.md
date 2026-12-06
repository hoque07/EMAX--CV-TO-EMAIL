# EMAX architecture

## Components

- `public/site`: static public application deployed to GitHub Pages.
- `public/site/src/matcher.js`: deterministic CV/job text matching and email drafting.
- `public/site/src/app.js`: browser UI, file extraction, report rendering and consent-based record submission.
- `public/admin`: protected admin interface served by the Node API service, not included in the GitHub Pages artifact.
- `server`: Node.js HTTP API, admin authentication, SQLite persistence and record export/import.
- `data`: local SQLite database. This directory is excluded from Git.
- `backups`: local database backups. This directory is excluded from Git.

## Data flow

1. A user selects a PDF, DOCX or TXT CV.
2. PDF.js or Mammoth extracts text inside the browser.
3. The matching engine analyses the in-memory CV text and pasted job description.
4. The browser generates an editable application email. An optional reference email supplies style cues such as greeting, tone, and list format. The sample remains in the tab.
5. Nothing is sent to the API unless the user checks the explicit sharing consent and presses **Save record for admin**.
6. The API stores only the applicant name (if entered), company, role, pasted job description, score, matched/missing skills and generated email. It does not accept or store the CV file or full extracted CV text.
7. The admin dashboard is protected by a password-derived login and an HttpOnly session cookie.

## Deployment topology

- GitHub Pages: static public site. The workflow tests the project, then publishes files from `public/site`. The public site hides record sharing when no API origin is configured.
- Render (or another Node host with persistent storage): API, SQLite database and admin dashboard.
- Local VS Code: same Node API with a local SQLite file at `data/cv2career.sqlite`.
- Live-to-local transfer: export a JSON backup from the live admin dashboard and import it into the local admin dashboard. There is no automatic database replication in v1.

## Security controls in v1

- No CV file or extracted CV text is sent to the backend.
- Application-record storage requires explicit opt-in consent.
- Admin passwords are stored as salted scrypt hashes.
- Admin sessions use random tokens; only token hashes are stored in SQLite.
- Admin session cookies are HttpOnly and SameSite=Strict; production cookies are Secure.
- Login and public record endpoints have in-memory rate limits.
- Public API requests are restricted by the configured CORS allowlist.
- SQL uses prepared statements.
- Request body sizes and field lengths are limited.
- User data, environment files and database files are excluded from Git.

## Scoring model

The match score is a transparent heuristic, not an AI judgement or hiring probability:

- Skill coverage: 50%
- Experience evidence: 20%
- Education alignment: 10%
- Responsibility text overlap: 20%

The score should always be interpreted alongside the evidence and limitations shown in the UI.
