# Contributing

Thanks for helping. This project is only as useful as its licensing data is accurate.

## Reporting a data problem

Use **Report an issue** in the app (it fills in the plans and feature you were looking at) or [open an issue](../../issues/new). Please include a link to a Microsoft source, such as a Microsoft Learn service description or a licensing announcement.

## Changing data

1. Edit YAML under `data/` (see the [data handbook](docs/developer/data-and-mcp-handbook.md)).
2. Cite your source in the pull request description.
3. Run `make validate-data` and `make test`.
4. If you add a plan file under `data/plans/`, also import it in `worker/catalogSources.ts`. A test fails until you do.

## Changing code

- Use the Node version in `.nvmrc` (`nvm install && nvm use`). Run `make install`, then `make dev`. `make` stops with a message if your Node doesn't match.
- Write the test first. Tests live in `__tests__/`, mirroring the source path.
- Shared, framework-free logic goes in `lib/`. The Worker in `worker/` must only import from `lib/` and `data/`.
- UI work follows [`DESIGN.md`](DESIGN.md). User-facing words follow [`COPY-voice.md`](COPY-voice.md).
- `make ci` must pass before you open a pull request.

AI coding agents: read [`AGENTS.md`](AGENTS.md) first.

## Pull requests

Keep them small and focused, describe what changed and why, and link the issue. By contributing you agree your work is released under the [MIT License](LICENSE).
