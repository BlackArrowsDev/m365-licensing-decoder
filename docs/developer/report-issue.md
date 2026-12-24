# Report an issue

The sidebar's **Report an issue** button opens a short form (type, description, optional source link). On submit it opens a prefilled **GitHub new-issue page** in a new tab. The reporter reviews and posts it under their own GitHub account, so the app needs no email service, CAPTCHA or secrets.

## What gets prefilled

| Field | Content |
|-------|---------|
| Title | `[Type] From plan → To plan` when a comparison is open, otherwise `[Type] ` |
| Body | The issue, the source link, and context: type, comparison summary (plans, purchase option, open feature row), page URL |
| Labels | The type id (`bug`, `incorrect-information`, `improvement`, `feature-request`). GitHub applies labels only for users with triage access and ignores labels that do not exist |

URL building lives in `lib/reportIssue.ts`. Page context comes from `components/report-issue/ReportIssuePageContext.tsx`.

## Pointing a fork at its own repository

Set `NEXT_PUBLIC_REPO_URL` at build time (see `.env.local.example`), for example `https://github.com/your-org/your-fork`. A trailing slash or `.git` is fine.
