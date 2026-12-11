-- CreateTable
CREATE TABLE "media" (
    "id" UUID NOT NULL,
    "object_key" TEXT NOT NULL,
    "mime" VARCHAR(50) NOT NULL,
    "bytes" INTEGER NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "checksum" VARCHAR(64) NOT NULL,
    "source_url" VARCHAR(2048) NOT NULL,
    "creator" VARCHAR(200) NOT NULL,
    "license" VARCHAR(200) NOT NULL,
    "attribution" VARCHAR(500) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "version_media" (
    "version_id" UUID NOT NULL,
    "media_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "alt_fa" VARCHAR(300) NOT NULL,
    "alt_en" VARCHAR(300) NOT NULL,

    CONSTRAINT "version_media_pkey" PRIMARY KEY ("version_id","media_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "media_object_key_key" ON "media"("object_key");

-- CreateIndex
CREATE INDEX "version_media_media_id_idx" ON "version_media"("media_id");

-- CreateIndex
CREATE UNIQUE INDEX "version_media_version_id_position_key" ON "version_media"("version_id", "position");

-- AddForeignKey
ALTER TABLE "version_media" ADD CONSTRAINT "version_media_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "catalog_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "version_media" ADD CONSTRAINT "version_media_media_id_fkey" FOREIGN KEY ("media_id") REFERENCES "media"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
