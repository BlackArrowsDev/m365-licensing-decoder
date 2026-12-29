# Report an issue

The top nav's **Report an issue** button opens a short form (type, description, optional source link). On submit it opens a prefilled **GitHub new-issue page** in a new tab. The reporter reviews and posts it under their own GitHub account, so the app needs no email service, CAPTCHA or secrets. An optional email fallback is described below.

## What gets prefilled

| Field | Content |
|-------|---------|
| Title | `[Type] From plan → To plan` when a comparison is open, otherwise `[Type] ` |
| Body | The issue, the source link, and context: type, comparison summary (plans, purchase option, open feature row), page URL |
| Labels | The type id (`bug`, `incorrect-information`, `improvement`, `feature-request`). GitHub applies labels only for users with triage access and ignores labels that do not exist |

URL building lives in `lib/reportIssue.ts`. Page context comes from `components/report-issue/ReportIssuePageContext.tsx`.

## Pointing a fork at its own repository

Set `NEXT_PUBLIC_REPO_URL` at build time (see `.env.local.example`), for example `https://github.com/your-org/your-fork`. A trailing slash or `.git` is fine.

## Optional email fallback

Reporters without a GitHub account can send the same report by email when `NEXT_PUBLIC_REPORT_EMAIL` is set at build time. The dialog then shows "No GitHub account? Send by email" under the buttons. It opens the reporter's own mail app (a `mailto:` link) with the issue title as the subject and the issue body as the message, so the site still sends nothing itself and needs no email service or secrets.

- Unset or not a valid address: no email option appears. Forks never show your address unless they set their own.
- Set it only once the address actually receives mail (for example through Cloudflare Email Routing).
- Very long reports may be cut short by some mail apps, which limit `mailto:` link length. The GitHub path has no such limit.

## Issue template

People who open an issue directly on GitHub (not through the app) can pick the **Wrong license information** template (`.github/ISSUE_TEMPLATE/wrong-license-info.yml`). It asks for the plan, the feature or limit, what the app says, what is correct, and a Microsoft source link, and it applies the `incorrect-information` label. Blank issues stay enabled so the app's prefilled links keep working.
