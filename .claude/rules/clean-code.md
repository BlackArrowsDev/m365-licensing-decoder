# Clean Code Standards

## Naming

- Use intention-revealing names. A reader should understand purpose without comments.
- Classes/types: `PascalCase`. Functions/variables: `camelCase`. Constants: `UPPER_SNAKE_CASE`.
- Booleans start with `is`, `has`, `should`, `can` (e.g. `isEnabled`, `hasAccess`).
- Avoid abbreviations unless they are industry-standard (`id`, `url`, `api`).

## Functions

- Single responsibility — each function does exactly one thing.
- Max ~20 lines. If longer, extract a helper.
- Max 3 parameters. Use an options/config object for more.
- Pure functions preferred — same inputs always produce same outputs, no side effects.
- Early returns over nested conditionals.

```typescript
// ❌ BAD
function process(data: Data) {
  if (data) {
    if (data.isValid) {
      // ...deep nesting
    }
  }
}

// ✅ GOOD
function process(data: Data) {
  if (!data) return;
  if (!data.isValid) return;
  // ...flat logic
}
```

## Error Handling

- Never swallow errors with empty catch blocks.
- Use typed/custom error classes for domain errors.
- Always log context: what failed, with what inputs, and why.

```typescript
// ❌ BAD
try { await save(record); } catch (e) {}

// ✅ GOOD
try {
  await save(record);
} catch (error) {
  logger.error('Failed to save record', { recordId: record.id, error });
  throw new PersistenceError('Record save failed', { cause: error });
}
```

## Code Structure

- One concept per file. If a file has multiple unrelated exports, split it.
- Group related files by feature/domain, not by technical layer.
- Keep files under 200 lines. If larger, decompose.
- Imports ordered: external libs → internal shared libs → local modules.

## Comments

- Code should be self-documenting. Comments explain *why*, never *what*.
- Delete commented-out code — that is what version control is for.
- Use JSDoc/docstrings for public APIs and exported functions.

## Formatting

- Consistent indentation (project-configured).
- One blank line between logical sections.
- No trailing whitespace.
- Files end with a single newline.
