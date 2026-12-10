# Tests

- `e2e/` — Playwright tests, fixtures and browser reports (planned).

Integration tests that exercise PostgreSQL, ownership, CSRF, publication and
trip invariants belong with the owning application package. Do not replace
real database integrity or security checks with mocks.
