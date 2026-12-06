# Privacy and record handling

EMAX processes the uploaded CV and optional reference email in the user's browser. The CV file, complete extracted CV text, and reference sample stay in memory during the session. PDF and DOCX support loads the parsing libraries from a CDN.

When a Node API is configured, the user may choose to share an application record. The consent statement identifies the fields sent to the site administrator: applicant name if entered, company, job title, pasted job description, match score, matched and missing skills, and the generated email draft. Keep consent optional and clear because these fields can contain personal information.

The admin can inspect, export, import and delete application records. The configured default retention period is 365 days. Local and hosted databases are separate; a live export can be imported into the local database by an administrator.

The public Git repository must contain source code only. Never commit CV files, extracted CV text, user application records, `.env` files, database files, access tokens or passwords.

Before collecting real visitor records, publish a privacy notice and contact address appropriate to the site owner and hosting jurisdiction. V1 does not provide a public user account or self-service deletion workflow; the site administrator must handle deletion requests.
