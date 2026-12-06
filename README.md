# EMAX

EMAX compares your CV with a job posting and drafts an editable application email using evidence from the CV. Paste a reference email to guide the draft's tone and format, or choose one of the built-in writing styles.

[Open EMAX](https://hoque07.github.io/EMAX--CV-TO-EMAIL/) · [VS Code update guide](docs/VS-CODE-UPDATE-GUIDE.txt) · [Changelog](CHANGELOG.md)

## What you can do

- Load a PDF, DOCX, or TXT CV and review what the browser extracted.
- Compare skills, experience, education, and responsibilities with a job posting.
- Use an optional reference email to adapt the greeting, tone, length, list format, and sign-off. The sample stays in the browser tab.
- Edit the draft, then copy it or download it as text.

The fit score measures text overlap and evidence coverage. Review the result and draft before using them. PDF and DOCX parsing needs an internet connection to load PDF.js and Mammoth. Scanned PDFs need searchable text or prior OCR.

## Run locally on Windows

Install Node.js 22.13 or newer and open the repository folder in VS Code. In a PowerShell terminal, run the following commands.

```powershell
npm.cmd run setup
npm.cmd start
```

| Local route | What it opens |
| --- | --- |
| [http://127.0.0.1:3000/](http://127.0.0.1:3000/) | CV matching and email drafting |
| [http://127.0.0.1:3000/admin/](http://127.0.0.1:3000/admin/) | Sign-in and records shared by consent |
| [http://127.0.0.1:3000/api/health](http://127.0.0.1:3000/api/health) | API and storage status |

Setup creates `.env` with local admin credentials. Keep that file private. The app uses Node's built-in SQLite support and has no npm runtime dependencies. Use `npm.cmd run dev` for a watch server, `npm.cmd test` for the tests, and `npm.cmd run db:backup` for a local database backup.

## Repository layout

| Path | Purpose |
| --- | --- |
| `public/site/` | Public interface, matching engine, reference styles, and email drafts |
| `public/admin/` | Admin interface for consented application records |
| `server/` | Node API, SQLite storage, setup, and backup |
| `tests/` | Matching, drafting, consent, and API tests |
| `docs/` | VS Code guide, architecture, privacy, and release notes |
| `.github/workflows/pages.yml` | Test and publish the public site on GitHub Pages |

## Deployment

GitHub Pages publishes the public matching and drafting interface after tests pass on `main`. It runs CV parsing, matching, and draft generation in the browser. The admin dashboard and consent-based records require the Node service, configured locally or hosted with persistent SQLite storage. The repository includes a Render blueprint for a separate API deployment.

See [architecture](docs/ARCHITECTURE.md), [privacy and records](docs/PRIVACY.md), and the [release workflow](docs/VERSIONING.md) for maintenance details.

## License

[MIT](LICENSE)
