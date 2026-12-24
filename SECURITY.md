# Security

The deployed Worker is read-only. It serves static files and answers queries over YAML bundled at build time. It has no login, no database, no secrets and no outbound network calls.

If you find a vulnerability (in the Worker, the MCP endpoint, or a dependency), please report it privately through GitHub's **Report a vulnerability** button on the repository's Security tab rather than opening a public issue. We aim to respond within a week.
