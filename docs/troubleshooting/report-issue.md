# Report an issue: nothing opens, or the issue lands in the wrong repository

## Symptom

Submitting **Report an issue** does nothing visible, or GitHub opens the upstream repository instead of your fork.

## Diagnosis

- **Nothing opens:** the browser blocked the new tab. The form calls `window.open` from the submit handler, which most browsers allow, but strict popup blockers or extensions can still block it.
- **Wrong repository:** `NEXT_PUBLIC_REPO_URL` was not set when the site was built. It is read at build time, not at runtime.

## Fix

1. Allow popups for the site, or check the browser's blocked-popup indicator.
2. Set `NEXT_PUBLIC_REPO_URL` in `.env.local` or your build environment, then rebuild and redeploy.

## Prevention

Set `NEXT_PUBLIC_REPO_URL` in the Cloudflare build settings when you fork. See [report-issue.md](../developer/report-issue.md).
