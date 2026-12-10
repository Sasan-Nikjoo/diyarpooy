# Diyarpooy — Product definition

Product: Diyarpooy (دیارپوی) | ID: TDP-001 | Revision: 0.3 | Date: 2026-12-08
Status: Product direction confirmed; details proposed for review.

## Context and confirmed decisions

- Consumer-facing public travel website, focused on Iran.
- Persian and English product experience, including public content.
- Hybrid discovery and personal itinerary planning.
- Curated public content managed by administrators.
- New independent brand: Diyarpooy (دیارپوی), confirmed by owner on 2026-12-08. Domain and visual identity clearance remain open.
- Engineering portfolio, not a revenue-generating project. Solo developer, 5–10 hours/week.
- Next.js and NestJS; PostgreSQL recommended for persistent relational data. Iranian cloud provider; budget undecided.

## Problem hypothesis

Travel information is scattered across sources; travelers may need separate tools to find attractions, save them and create a daily plan. This is a hypothesis, not a validated research finding.

## Vision and value proposition

Make discovering Iran and planning personalized journeys a seamless, accessible and inspiring experience for Persian-speaking and international travelers. Diyarpooy connects a curated bilingual catalog with a private personal trip planner.

## Primary journeys

1. Guest discovers a destination, filters attractions, opens a bilingual detail page and views its map location without signing in.
2. Registered user saves attractions, creates a trip with inclusive start/end dates and assigns and reorders places by day.
3. Administrator prepares both translations and media credits, reviews sources, then publishes or unpublishes content.

## Proposed launch boundary

Three cities (suggested: Isfahan, Shiraz, Yazd), 30 verified attractions total, six categories and at least one licensed image per attraction. These quantities and cities are planning targets, not confirmed content or user decisions. Prioritize a small, complete catalog over quantity. No bookings, payments, ads, public reviews, social feed, automatic routing or AI recommendations in v1.0.

## Success measures

Public bilingual website on a custom domain over HTTPS; complete discover/save/plan flow; content provenance and credits; automated checks for critical flows; reproducible Docker-based environment; documented deployment and tested restore; public demo and engineering case study without exposure of credentials or private data. No revenue, conversion or traffic targets.
