# Test-Driven Development (TDD)

Every code change follows the Red-Green-Refactor cycle. Tests come first, always.

## The Cycle

1. **Red** — Write a failing test that defines the desired behavior.
2. **Green** — Write the minimum code to make the test pass.
3. **Refactor** — Clean up the implementation while keeping tests green.

## Rules

- **Never write production code without a failing test first.**
- Each test covers exactly one behavior. Name it `should <expected behavior>`.
- Tests are independent — no shared mutable state between tests.
- Tests are fast — mock external services, databases, and network calls.
- Run the full test suite before committing. All tests must pass.

## Test Structure (Arrange-Act-Assert)

```typescript
describe('calculateDiscount', () => {
  it('should apply 10% discount for orders over $100', () => {
    // Arrange
    const order = { total: 150 };

    // Act
    const result = calculateDiscount(order);

    // Assert
    expect(result.discountedTotal).toBe(135);
  });
});
```

## What to Test

| Layer          | What to verify                                   |
|----------------|--------------------------------------------------|
| Unit           | Pure logic, transformations, calculations        |
| Integration    | Service interactions, database queries, API calls|
| E2E            | Critical user workflows, happy + error paths     |

## Test File Placement

- Tests live in the top-level **`__tests__/`** directory, mirroring the source path — they are
  **not** co-located with source.
  - `lib/diff.ts` → `__tests__/lib/diff.test.ts`
  - `components/RiskOfChangeCard.tsx` → `__tests__/components/RiskOfChangeCard.test.tsx`
  - data/YAML validation → `__tests__/data/`
- Runner is **Vitest** (`make test`, `make test-watch`, `make test-coverage`; config in
  `vitest.config.ts` / `vitest.setup.ts`).
- Shared test helpers and fixtures live under `__tests__/`; add them there if needed. This
  repo has no `libs/shared/test-utils/`, `__fixtures__/`, or `__mocks__/` directories — ignore
  those paths from the generic version of this rule.

## Coverage Expectations

- New code must have tests. No exceptions.
- Aim for meaningful coverage, not percentage vanity. Cover edge cases and error paths.
- Untested code is unfinished code.

## When Modifying Existing Code

1. First, verify existing tests still pass.
2. Write a new test that captures the change you are about to make.
3. See it fail (confirms the test actually validates the change).
4. Implement the change. See it pass.
5. Refactor if needed.
