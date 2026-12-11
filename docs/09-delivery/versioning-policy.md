# Versioning policy

Status: adopted for the local implementation | Date: 2026-12-11
Scope: application versions, documentation handoff versions and requirements
revisions.

## Three separate version axes

| Axis | Current value | Where it lives | Meaning |
|---|---|---|---|
| Application version | `0.1.0` | root `package.json`; mirrored in private workspace packages | SemVer version of the app slice |
| Documentation handoff | `1.0` | README, handoff docs | Version of the engineering handoff package |
| Requirements revision | `0.3` | PRD, SRS, FR/NFR/BR, RTM | Revision of the draft requirements set |

These are deliberately different. The execution guide says to keep the
documentation version distinct from the application semver. A documentation
handoff version is not an application release.

## Application semantic versioning

Use `MAJOR.MINOR.PATCH`:

- `MAJOR` increments for incompatible product/API changes after `1.0.0`.
- `MINOR` increments for a completed milestone or backward-compatible feature
  set.
- `PATCH` increments for backward-compatible fixes.
- Pre-1.0 releases use `0.x.y`; the public MVP release is `1.0.0`.
- Pre-release identifiers may use `-rc.N` when needed.

The root `package.json` is authoritative. Private workspace packages mirror the
version for convenience; they are not independently published.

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

## Milestone/release procedure

1. All required CI checks pass on `main`.
2. Move `## [Unreleased]` changes into a dated `## [X.Y.Z] — YYYY-MM-DD` section.
3. Bump the root `package.json` version and mirror it in private workspace
   packages.
4. Run `pnpm install --frozen-lockfile`, then `pnpm lint`, `pnpm typecheck`,
   `pnpm test:unit`, `pnpm test:integration`, `pnpm build` and `pnpm test:e2e`.
5. Open and merge a release-preparation PR through the protected `main` branch.
6. Create an annotated tag on the merged commit:

   ```powershell
   git switch main
   git pull --ff-only
   git tag -a vX.Y.Z -m "Diyarpooy X.Y.Z"
   git push origin vX.Y.Z
   ```

7. Create a GitHub Release from the tag with the changelog section and the
   commit SHA. A tag is immutable; do not move or reuse it.
8. Record release evidence: commit SHA, CI run, test results, migration status,
   known limitations and any deployment URL only if actually deployed.
9. Public release still requires the owner gates in
   `docs/08-delivery/quality-release.md`; a tag does not authorize deployment.

## Hotfixes

- Branch from the tagged release or current `main`, depending on the supported
  line.
- Bump `PATCH`.
- Add a `### Fixed` changelog entry.
- Merge through the protected branch and tag the new patch version.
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

After this policy is merged, create the first application tag:

```powershell
git switch main
git pull --ff-only
git tag -a v0.1.0 -m "Diyarpooy 0.1.0 - M1 local catalog vertical slice"
git push origin v0.1.0
```

Then create a GitHub Release for `v0.1.0`. The M1 report is the release evidence;
the app is still local-only and not publicly deployed.
