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

## Automated releases (semantic-release)

Releases are automated by semantic-release through
`.github/workflows/release.yml` and `.releaserc.json`.

On every push to `main` (after a PR merge), the release workflow:

1. analyzes conventional commits since the last tag,
2. computes the next SemVer version,
3. updates `CHANGELOG.md` and synchronizes package versions through
   `scripts/sync-version.mjs`,
4. commits the release metadata as
   `chore(release): X.Y.Z [skip ci]`,
5. creates the annotated `vX.Y.Z` tag and a GitHub Release,
6. leaves code changes to the already-tested PR commits.

Bump rules:

| Commit type | Example | Release |
|---|---|---|
| `fix:` | `fix(api): handle expired token` | patch |
| `feat:` | `feat(web): add login form` | minor |
| `feat!:` / `BREAKING CHANGE:` | incompatible change | major |
| `docs:` / `chore:` / `test:` | documentation/tooling | no app release by default |

No one types a version number for normal releases. The release workflow owns
`package.json`, `CHANGELOG.md`, the tag and the GitHub Release.

### Branch protection exception

The release workflow pushes only a release-metadata commit to `main`. The
`main-protection` ruleset must therefore include **GitHub Actions** in its
bypass list. This exception does not allow direct human pushes and does not
bypass CI for code PRs.

### Manual fallback

If the release workflow is unavailable, an owner may create the same annotated
tag manually after the release PR/metadata is ready. Manual tags are an
emergency fallback, not the normal process. A tag is immutable; never move or
reuse it.

## Hotfixes

- Branch from `main` (or the supported release line), use a `fix:` commit and
  merge through the protected branch.
- semantic-release creates the next patch tag automatically.
- Never force-push or move an existing release tag.

## Git tags and CI

The CI workflow runs for:

- pull requests,
- pushes to `main`,
- pushes of `v*` tags,
- manual `workflow_dispatch`.

The release workflow runs on pushes to `main` and manual dispatch. Tag builds
use the same quality and E2E jobs. A tag is evidence of a tested commit, not
proof of a public deployment.

## Current action

The baseline tag `v0.1.0` already exists on `main`. After the semantic-release
setup is merged:

1. Add **GitHub Actions** to the ruleset bypass list.
2. Merge the first `feat:` or `fix:` PR.
3. Confirm the Release workflow updated the version/changelog, pushed the
   release commit and created the next tag/release.
4. Keep public release behind the owner gates in
   `docs/08-delivery/quality-release.md`; a tag does not authorize deployment.
