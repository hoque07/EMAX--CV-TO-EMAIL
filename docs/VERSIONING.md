# Release and backup policy

## Release workflow

- Start each change from the latest `main` and use a feature branch.
- Keep `VERSION`, `package.json`, both HTML footers, and `CHANGELOG.md` in sync for a release.
- Merge after reviewing the diff and passing tests. Verify the Pages deployment and tag the tested release commit.
- Keep the original v1.0.0 ZIP and published tags as recovery points. Leave published tags pointing to their original commits.

## Database changes

1. Create a feature branch and back up the current SQLite database.
2. Write migrations for the previous supported schema and preserve existing records.
3. Test the migration and recovery on a copy of the database.
4. Export hosted admin records before deploying a database change.

For a public site regression, revert the relevant change on `main` and let GitHub Pages publish the correction. For the full contributor workflow, see the [VS Code update guide](VS-CODE-UPDATE-GUIDE.txt).

## Database backup

Run `npm run db:backup` while the local application is configured. The command creates a consistent SQLite snapshot under `backups/`. Backups are local-only and are not committed to Git.
