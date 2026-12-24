---
name: pr-description
description: Generate professional, thorough pull request descriptions that other developers will love. Use this skill whenever the user wants to write a PR description, open a pull request, document their changes, or asks how to describe what they built. Also triggers for "write my PR", "draft a pull request", "what should I put in my PR", or any time the user has finished coding and needs to communicate their changes to teammates.
---

# PR Description Generator

Generate clear, complete, developer-friendly pull request descriptions that give reviewers everything they need.

## Step 1: Gather Context

Before writing, collect as much of the following as possible. Ask the user for anything missing that seems important.

- What changed? Ask the user to describe what they built or fixed in plain language.
- Why did it change? The motivation — bug, feature request, tech debt, etc.
- Is there a ticket or issue? Jira, Linear, or GitHub Issue number or link.
- What type of PR is this? Bug fix, new feature, refactor, docs, breaking change, config, or tests.
- Are there any breaking changes? API changes, renamed functions, removed fields.
- How was it tested? Unit tests, manual testing steps, screenshots.
- Any special reviewer notes? Known tradeoffs, areas of concern, things to look at closely.

You can infer some of these from context if the user has already described their changes in the conversation.

## Step 2: Write the PR Description

Use this template. Include every section. Skip a section only if it genuinely does not apply, and say so briefly.

---

## Summary

What does this PR do and why? Write 2 to 4 sentences so someone who has not seen the ticket can understand it.

## Type of Change

Check all that apply.

- [ ] Bug fix (non-breaking change that fixes an issue)
- [ ] New feature (non-breaking change that adds functionality)
- [ ] Breaking change (fix or feature that changes existing behavior)
- [ ] Refactor or tech debt (no behavior change)
- [ ] Documentation update
- [ ] Config, infra, or CI change
- [ ] Tests only

## What Changed

Bullet list of the specific changes made. Be concrete. Mention file names, function names, endpoints, or components where helpful.

## Why This Approach

Briefly explain any non-obvious decisions. Why this solution over alternatives? What tradeoffs were made? This section is optional but valued by reviewers.

## Related Issues and Tickets

Link to any Jira tickets, Linear issues, GitHub issues, or Slack threads.

Closes #

## How to Test

Step-by-step instructions for a reviewer to verify this works.

1.
2.
3.

Expected result:

## Screenshots or Recordings

Required for UI changes. Optional but appreciated for everything else.

## Checklist

- [ ] My code follows the project style guidelines.
- [ ] I have reviewed my own code before requesting review.
- [ ] I have added or updated tests where applicable.
- [ ] I have updated documentation if needed.
- [ ] I have checked for breaking changes and called them out above.
- [ ] This PR is small enough to review in one sitting (under 400 lines). If not, consider splitting it.

## Notes for Reviewers

Anything specific you want reviewers to focus on, be aware of, or approve a decision you made.

---

## Tips for a Great PR

Keep it small. The best PRs change one thing. If there are more than 10 bullet points in "What Changed", suggest to the user that they consider splitting the PR.

Write for the future. PR descriptions become permanent record. Write as if someone will read this in 6 months with zero context.

Link everything. Tickets, related PRs, Slack discussions, docs — if it helped you understand the change, link it.

Explain the why, not just the what. The code shows what changed. The PR description should explain why.

Flag risk honestly. If something is a known tradeoff or the approach is uncertain, say so. Reviewers can help but only if they know where to look.

## Type Label Reference

- Bug fix: Fixing broken behavior.
- New feature: Adding new capability.
- Breaking change: Changing existing public behavior.
- Refactor: Improving code without changing behavior.
- Docs: README, comments, wikis.
- Config or Infra: CI, environment variables, Dockerfiles, build scripts.
- Tests: Adding or fixing tests only.

## Output Format

Present the final PR description as a clean markdown code block the user can copy and paste directly into GitHub, Azure DevOps, or wherever they open PRs.

After presenting it, offer to adjust the tone, add more detail to any section, or shorten it if the PR is small or simple.
