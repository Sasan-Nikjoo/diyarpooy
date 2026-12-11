# Versioning policy

Status: manual milestone versioning | Date: 2026-12-11
Scope: application versions, documentation handoff versions and requirements
revisions.

## Three separate version axes

| Axis | Current value | Where it lives | Meaning |
|---|---|---|---|
| Application version | `0.1.0` | root `package.json` and README | SemVer version of the app slice |
| Documentation handoff | `1.0` | README, handoff docs | Version of the engineering handoff package |
| Requirements revision | `0.3` | PRD, SRS, FR/NFR/BR, RTM | Revision of the draft requirements set |

These are deliberately different. A documentation handoff version is not an
application release.

## Application semantic versioning

Use `MAJOR.MINOR.PATCH`:

- `MAJOR` increments for incompatible product/API changes after `1.0.0`.
- `MINOR` increments for a completed milestone or backward-compatible feature
  set.
- `PATCH` increments for backward-compatible fixes.
- Pre-1.0 releases use `0.x.y`; the public MVP release is `1.0.0`.
- Pre-release identifiers may use `-rc.N` when needed.

Versioning is manual. There is no automatic release workflow. The root
`package.json` and the README are the authoritative places where the current
application version is shown.

## Current milestone map

| Version | Milestone | Status |
|---|---|---|
| `0.1.0` | M1 public catalog vertical slice | Current, local only |
| `0.2.0` | M2 auth, sessions, admin, publication and media | Planned |
| `0.3.0` | M3 public discovery, map and SEO | Planned |
| `0.4.0` | M4 accounts, favorites and deletion | Planned |
| `0.5.0` | M5 planner and trips | Planned |
| `1.0.0` | Public MVP after all release gates and owner approval | Planned |

This map is a planning convention, not a commitment. Adjust it with an ADR if
scope changes materially.

## What happens on every change

Every pull request:

1. Updates the `## [Unreleased]` section of `CHANGELOG.md` when the change is
   user-visible, behavioral, security-relevant or operational.
2. Updates linked requirements, ADRs, backlog and tests when scope or behavior
   changes.
3. Does **not** bump the application version for every commit or every small PR.
4. Uses conventional commit prefixes (`feat:`, `fix:`, `docs:`, `chore:`,
   `test:`).

Documentation-only changes do not bump the application version. They may update
the documentation handoff history or requirement revision when they materially
change the handoff.

## Milestone/release procedure (manual)

1. Confirm the required CI checks pass on `main`.
2. Move `## [Unreleased]` changes in `CHANGELOG.md` into a dated
   `## [X.Y.Z] — YYYY-MM-DD` section.
3. Update the application version in:
   - root `package.json`,
   - the README status/version line,
   - private workspace packages if they mirror the app version.
4. Run `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`,
   `pnpm test:unit`, `pnpm test:integration`, `pnpm build` and `pnpm test:e2e`.
5. Open and merge a release-preparation PR through the protected `main` branch.
6. Optionally create an annotated milestone tag:

   ```powershell
   git switch main
   git pull --ff-only
   git tag -a vX.Y.Z -m "Diyarpooy X.Y.Z"
   git push origin vX.Y.Z
   ```

7. Optionally create a GitHub Release from the tag. A tag is immutable; do not
   move or reuse it.
8. Record release evidence: commit SHA, CI run, test results, migration status,
   known limitations and any deployment URL only if actually deployed.
9. Public release still requires the owner gates in
   `docs/08-delivery/quality-release.md`; a tag does not authorize deployment.

## Hotfixes

- Branch from `main` (or the supported release line), use a `fix:` commit and
  merge through the protected branch.
- Bump `PATCH` manually and add a `### Fixed` changelog entry.
- Never force-push or move an existing release tag.

## Git tags and CI

The CI workflow runs for:

- pull requests,
- pushes to `main`,
- pushes of `v*` tags,
- manual `workflow_dispatch`.

Tag builds use the same quality and E2E jobs. A tag is evidence of a tested
commit, not proof of a public deployment.

## Current action

The baseline tag `v0.1.0` already exists on `main`. The current application
version is `0.1.0`. For M2, manually update the README/package version to
`0.2.0` when the milestone is complete, update the changelog, and open the normal
release-preparation PR.
