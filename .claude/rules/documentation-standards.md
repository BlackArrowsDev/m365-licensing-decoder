# Documentation Standards

All project documentation lives in `./docs/` and must stay current with the codebase.

## Directory Structure

```
docs/
  architecture/     # System design, diagrams (mermaid), ADRs
  developer/        # Setup, workflows, conventions, how-to guides
  troubleshooting/  # Common issues, debugging guides, runbooks
```

## When to Update Docs

| Change                              | Update                                 |
|-------------------------------------|----------------------------------------|
| New service or module               | `docs/architecture/` — add diagram     |
| New developer workflow              | `docs/developer/` — add guide          |
| Bug fix with non-obvious root cause | `docs/troubleshooting/` — add entry    |
| API change                          | `docs/developer/` — update API docs    |
| Infrastructure change               | `docs/architecture/` — update diagrams |
| New environment variable            | `docs/developer/` — update config ref  |

## Architecture Docs (`docs/architecture/`)

- Use Mermaid diagrams for all visual documentation.
- Every system-level change gets an updated diagram.
- Include Architecture Decision Records (ADRs) for significant choices.

````markdown
## Example Mermaid Diagram

```mermaid
graph TD
    A[Client] --> B[API Gateway]
    B --> C[Auth Service]
    B --> D[Dashboard Service]
    D --> E[(Database)]
```
````

## Developer Docs (`docs/developer/`)

- Getting started guide (prerequisites, setup, first run).
- Configuration reference (every env var documented).
- Development workflows (branching, testing, deployment).
- API documentation for internal and external endpoints.

## Troubleshooting Docs (`docs/troubleshooting/`)

- Organized by symptom, not by cause.
- Each entry: **Symptom** → **Diagnosis** → **Fix** → **Prevention**.
- Include exact error messages for searchability.
- Link to relevant architecture docs for context.

## Formatting Rules

- Markdown only. No proprietary doc formats.
- One topic per file. Use descriptive filenames (`auth-flow.md`, not `doc1.md`).
- Headings follow a logical hierarchy (h1 → h2 → h3, no skipping).
- Code blocks always specify the language for syntax highlighting.
