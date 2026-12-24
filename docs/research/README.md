# Licensing research

The research behind the catalog in [`data/`](../../data/). Every value in `data/plans/*.yaml`, `data/feature-impacts.yaml` and `data/transition-advisories.yaml` should trace back to a note here and, through it, to a Microsoft source (almost all citations are Microsoft Learn service descriptions and licensing pages).

## Layout

| Folder | What it holds |
|--------|---------------|
| [`research/plans/`](research/plans/) | One file per **component plan** (Exchange Online Plan 1, Entra ID P1, Intune Plan 2, Defender for Endpoint P2, …). The canonical feature set for that plan wherever it appears. |
| [`research/bundles/`](research/bundles/) | One file per **bundle** (Business Basic/Standard/Premium, Office 365 E1, Microsoft 365 E3/E5, F1/F3, frontline add-ons). Lists which component plans the bundle carries. |
| [`research/deltas/plans/`](research/deltas/plans/) | What changes moving between two component plans (`from--to`, `none--x` for an add). Each has a summary, user impact and admin impact file. |
| [`research/deltas/families/`](research/deltas/families/) | Family boundaries (Business → Enterprise, Enterprise → Frontline). |
| [`research/deltas/bundle-features/`](research/deltas/bundle-features/) | Bundle-level features that are not a component plan (e.g. Windows Business). |
| [`research/taxonomy/`](research/taxonomy/) | Shared definitions: feature classification (user/admin/compliance-facing), bundle families, prerequisite patterns. |

Files link to each other with `[[file-name]]` wiki links (readable in Obsidian or any wiki-link-aware editor).

## Status and freshness

Each file has `status:` front matter (`validated` or `raw`) and a footer recording when it was created, validated by the maintainer, and when it must be re-verified (a six-month rule).

- **raw / NOT validated** means research collected but not yet signed off. Do not change `data/` on the strength of a raw file alone.
- **Past its re-verify date** means re-check it against the cited Microsoft pages before relying on it. As of 2026-12-23, 26 files are past due and 48 more fall due that day.

## Not yet published

Some files link to companion material that is not in this repository yet: decision records (`docs/decisions/`), the citation index (`data/citations/index.md`), and staged raw/validated data snapshots (`data/raw/`, `data/validated/`). Those links will not resolve until that material is added.

## Using it

- **Changing data:** find the plan, bundle or delta here first, then edit the YAML. See the [data handbook](../developer/data-and-mcp-handbook.md).
- **Disagreeing with it:** open an issue with the Microsoft source. Fix the research and the YAML in the same pull request, and update the file's validated / re-verify dates.

The catalog's own date is `lastUpdated` in [`data/catalog-manifest.yaml`](../../data/catalog-manifest.yaml).
