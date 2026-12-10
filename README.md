# Diyarpooy | دیارپوی — Agent Engineering Handoff v1.0
Project TDP-001 | 2026-12-08 | Target product v1.0 MVP

This package contains a proposed implementation-level design plus all v0.5 source documentation and the standalone POC-01 archive. It is not a production app, formally approved baseline, or proof of successful execution. Start with [AGENTS.md](AGENTS.md). Local implementation can proceed on working defaults; external services, spending, material changes and public launch require owner approval. Do not treat the documentation version as application release version.

## Repository status (2026-12-10)

The handoff has been moved into a pnpm monorepo at the repository root. M1 now
provides a local catalog vertical slice: NestJS API, fa/en Next.js pages,
PostgreSQL/Prisma migrations, fixture seed, integration tests and Playwright
E2E. There is no deployment and the remote CI workflow has not run yet. Project
commands use pnpm's managed Node 22.24.0 via `.npmrc`, leaving the system-wide
Node untouched. See [project status](docs/00-project-status.md),
[M1 report](docs/09-delivery/m1-report.md),
[ADR-000](docs/06-architecture/adr/ADR-000-working-baseline.md) and the
[dependency-ordered backlog](docs/09-delivery/backlog.md).

## Start here (authoritative for implementation)
| Document | Purpose |
|---|---|
| [Agent instructions](AGENTS.md) | Scope, authority, workflow and stop conditions |
| [Implementation baseline](docs/06-architecture/implementation-baseline.md) | Q-01–10 working defaults and conflict precedence |
| [System architecture and ADRs](docs/06-architecture/system-architecture.md) | Boundaries, flows, technology choices |
| [Data model and ERD](docs/06-architecture/data-model.md) | Domain entities, constraints, transactions |
| [SQL reference](docs/06-architecture/schema-reference.sql) | Logical schema, not applied migrations |
| [API contract](docs/06-architecture/api-contract.md) | Endpoint and behavior conventions |
| [OpenAPI JSON](docs/06-architecture/openapi.json) | Machine-readable routes and data shapes |
| [Security and privacy](docs/06-architecture/security-privacy.md) | Threat model, session, deletion, security rules |
| [UI/UX](docs/07-ux/ui-ux-specification.md) | Sitemap, screen behavior and textual wireframes |
| [Design system](docs/07-ux/design-system.md) | Tokens, responsive patterns, component inventory |
| [Execution guide](docs/08-delivery/execution-guide.md) | Repo structure, milestones, issue workflow, CI |
| [Quality and release](docs/08-delivery/quality-release.md) | Test strategy and release gates |
| [Deployment runbook](docs/08-delivery/deployment-runbook.md) | Infrastructure, env, monitoring, recovery |
| [Content seeding](docs/08-delivery/content-seeding.md) | Catalog inventory, sourcing, translation and publishing |
| [POC-01 reference](reference/README.md) | Existing unexecuted spike source archive |

## What the agent must still do
Create tasks/estimates, initialize repo, implement, pin versions, generate migrations and code, curate/translate actual content, run validation and tests, configure authorized services, and record evidence. Do not claim domain, provider, email, user research, legal/privacy review, accessibility or performance success until verified. No paid resources without approval. External blockers do not prevent local work. No need to redesign product from scratch.

## Historical requirements and analysis (preserved from v0.5)
These documents remain useful for requirements IDs, acceptance criteria, history and validation. Where a proposal differs from the implementation baseline, use the new baseline for local development and record material issues. Their historical statuses are not silently changed.

## Document index

| Document | Status |
|---|---|
| [Product definition](docs/01-discovery/product-definition.md) | Direction confirmed; baseline proposed |
| [Discovery and feasibility](docs/01-discovery/discovery-feasibility.md) | Draft; validation pending |
| [Project charter](docs/02-product/project-charter.md) | Draft for review |
| [Product identity](docs/02-product/product-identity.md) | Name confirmed; design and clearance pending |
| [Brand guidelines](docs/02-product/brand-guidelines.md) | Proposed visual and verbal identity |
| [Product requirements (PRD)](docs/03-requirements/prd.md) | Draft |
| [Software requirements (SRS)](docs/03-requirements/srs.md) | Draft; not an architecture specification |
| [Content and localization policy](docs/03-requirements/content-localization.md) | Draft |
| [Delivery roadmap and initial backlog](docs/04-planning/roadmap-backlog.md) | Proposed |
| [Decision and risk register](docs/04-planning/decisions-risks.md) | Living register |
| [Stakeholder analysis](docs/03-requirements/stakeholder-analysis.md) | Draft for review |
| [Proto-personas](docs/03-requirements/user-personas.md) | Draft for review |
| [User journeys](docs/03-requirements/user-journeys.md) | Draft for review |
| [Use case diagram](docs/03-requirements/use-case-diagram.md) | Draft for review |
| [Use case specifications](docs/03-requirements/use-case-specifications.md) | Draft for review |
| [Functional requirements](docs/03-requirements/functional-requirements.md) | Draft for review |
| [Non-functional requirements](docs/03-requirements/non-functional-requirements.md) | Draft for review |
| [Business rules](docs/03-requirements/business-rules.md) | Draft for review |
| [User stories & acceptance](docs/03-requirements/user-stories-acceptance.md) | Draft for review |
| [Requirements traceability](docs/03-requirements/requirements-traceability-matrix.md) | Draft for review |
| [Validation & baseline gate](docs/03-requirements/requirements-validation.md) | Draft for review |
| [Validation workbench v0.4](docs/05-validation/README.md) | Proposed, experiments not run |
| [Changelog](CHANGELOG.md) | Revision history |

## Workflow

Review the definition and charter, verify brand/domain clearance, run discovery validation tasks, revise PRD/SRS, then baseline requirements and start system design. Domain purchase is not required for local development. Keep the documents with the source repository under version control once it exists. Update requirement IDs and decision records rather than silently changing accepted scope. The canonical documentation language is proposed to be English; product UI/content must support Persian and English.

## v0.3 review status

Expanded requirements are prepared, not approved. Review the [validation gate](docs/03-requirements/requirements-validation.md), then complete discovery validation and baseline approval before system design. The CSV RTM and editable diagram sources are included. No code, repository, tests or cloud resources have been created.

## v0.4 review status

Q-01–10 are analyzed; VAL-01–08 and five technical spikes are planned. Canonical requirement IDs and RTM remain unchanged. Review [validation workbench](docs/05-validation/README.md) before approving a baseline. No execution or owner approval.

## v0.5 review status

[POC-01 execution record](docs/05-validation/poc-01-execution-record.md): standalone source and automated test specifications prepared; syntax-only check passed, dependency installation and runtime validation pending. Q-03/Q-05 remain open; VAL-03 not run. No production repository, cloud purchase or baseline approval.
