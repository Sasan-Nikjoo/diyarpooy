-- Reviewed constraints that Prisma cannot express in schema.prisma.

ALTER TABLE "catalog"
  ADD CONSTRAINT "catalog_slug_check"
  CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

ALTER TABLE "catalog"
  ADD CONSTRAINT "catalog_revision_check"
  CHECK ("revision" > 0);

ALTER TABLE "catalog"
  ADD CONSTRAINT "catalog_place_refs_check"
  CHECK (
    ("kind" = 'place' AND "destination_id" IS NOT NULL AND "category_id" IS NOT NULL)
    OR ("kind" <> 'place' AND "destination_id" IS NULL AND "category_id" IS NULL)
  );

ALTER TABLE "catalog_versions"
  ADD CONSTRAINT "catalog_versions_content_object_check"
  CHECK (jsonb_typeof("content") = 'object');
