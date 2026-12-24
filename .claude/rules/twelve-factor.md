# Twelve-Factor App Principles

Follow the [twelve-factor methodology](https://12factor.net/) when generating code.

## I. Codebase — One Repo, Many Deploys

One codebase tracked in Git. Shared code belongs in the repo-root `lib/` directory
(this repo uses `lib/`, not `libs/shared/`), not duplicated across modules.

> Note: this is a static Next.js export plus a small, stateless, read-only Cloudflare
> Worker (`worker/`) with no database and no secrets. The Worker follows VI (stateless:
> nothing kept between requests) and IX (fast start: the catalog parses once per isolate).
> Port binding and process-model concurrency are handled by the Workers runtime.

## II. Dependencies — Explicitly Declare and Isolate

All dependencies must be declared in manifest files (`package.json`, `requirements.txt`,
`go.mod`, etc.). Never rely on globally-installed tools or implicit system packages.
Pin versions for reproducible builds.

## III. Config — Store in the Environment

Never hardcode secrets, connection strings, or environment-specific values.
Use environment variables. Provide a `.env.example` with every required variable documented.

```typescript
// ❌ BAD
const dbUrl = 'postgres://user:pass@localhost:5432/mydb';

// ✅ GOOD
const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) throw new Error('DATABASE_URL is required');
```

## IV. Backing Services — Treat as Attached Resources

Databases, caches, queues, APIs — all accessed via config-driven URLs/credentials.
Swapping a local Postgres for an RDS instance should require only a config change,
zero code changes.

## V. Build, Release, Run — Separate Stages

Build compiles and bundles. Release combines build + config. Run executes the release.
Never modify code at runtime. Every release gets a unique identifier.

## VI. Processes — Stateless and Share-Nothing

Application processes must be stateless. Persist data in backing services (database,
Redis, S3), not in local memory or filesystem. No sticky sessions.

## VII. Port Binding — Self-Contained Services

The app exports HTTP (or other protocols) by binding to a port. No reliance on
external webserver injection. The port is configurable via environment variable.

## VIII. Concurrency — Scale via Process Model

Design for horizontal scaling. Use process types (web, worker, scheduler) rather
than threading for concurrency. Each process type scales independently.

## IX. Disposability — Fast Startup, Graceful Shutdown

Processes start quickly and shut down gracefully on SIGTERM. Handle in-flight
requests before exiting. Design all jobs to be reentrant and idempotent.

## X. Dev/Prod Parity — Minimize Environment Gaps

Use the same backing services in dev and production (e.g. Postgres everywhere,
not SQLite in dev). Use Docker/docker-compose to replicate production locally.

## XI. Logs — Event Streams to stdout

Write logs to `stdout`, never to files. Let the execution environment (Docker,
CloudWatch, ELK) handle log routing and aggregation. Use structured JSON logging.

## XII. Admin Processes — One-Off Tasks

Database migrations, data fixes, and maintenance scripts run as one-off processes
in the same environment and codebase as the app. Ship admin code with app code.
