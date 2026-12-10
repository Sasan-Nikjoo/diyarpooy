-- CreateEnum
CREATE TYPE "CatalogKind" AS ENUM ('destination', 'category', 'place');

-- CreateTable
CREATE TABLE "catalog" (
    "id" UUID NOT NULL,
    "kind" "CatalogKind" NOT NULL,
    "slug" VARCHAR(100) NOT NULL,
    "destination_id" UUID,
    "category_id" UUID,
    "draft_version_id" UUID,
    "published_version_id" UUID,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "catalog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "catalog_versions" (
    "id" UUID NOT NULL,
    "catalog_id" UUID NOT NULL,
    "content" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "catalog_versions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "catalog_draft_version_id_key" ON "catalog"("draft_version_id");

-- CreateIndex
CREATE UNIQUE INDEX "catalog_published_version_id_key" ON "catalog"("published_version_id");

-- CreateIndex
CREATE INDEX "catalog_kind_published_version_id_idx" ON "catalog"("kind", "published_version_id");

-- CreateIndex
CREATE INDEX "catalog_destination_id_idx" ON "catalog"("destination_id");

-- CreateIndex
CREATE INDEX "catalog_category_id_idx" ON "catalog"("category_id");

-- CreateIndex
CREATE UNIQUE INDEX "catalog_kind_slug_key" ON "catalog"("kind", "slug");

-- CreateIndex
CREATE INDEX "catalog_versions_catalog_id_idx" ON "catalog_versions"("catalog_id");

-- AddForeignKey
ALTER TABLE "catalog" ADD CONSTRAINT "catalog_destination_id_fkey" FOREIGN KEY ("destination_id") REFERENCES "catalog"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalog" ADD CONSTRAINT "catalog_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "catalog"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalog" ADD CONSTRAINT "catalog_draft_version_id_fkey" FOREIGN KEY ("draft_version_id") REFERENCES "catalog_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalog" ADD CONSTRAINT "catalog_published_version_id_fkey" FOREIGN KEY ("published_version_id") REFERENCES "catalog_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "catalog_versions" ADD CONSTRAINT "catalog_versions_catalog_id_fkey" FOREIGN KEY ("catalog_id") REFERENCES "catalog"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
