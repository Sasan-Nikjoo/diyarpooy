-- Reviewed constraints beyond Prisma schema.
ALTER TABLE "media" ADD CONSTRAINT "media_mime_check" CHECK ("mime" IN ('image/jpeg','image/webp'));
ALTER TABLE "media" ADD CONSTRAINT "media_bytes_check" CHECK ("bytes" > 0);
ALTER TABLE "media" ADD CONSTRAINT "media_dimensions_check" CHECK ("width" > 0 AND "height" > 0);
ALTER TABLE "media" ADD CONSTRAINT "media_checksum_check" CHECK (char_length("checksum") = 64);
ALTER TABLE "version_media" ADD CONSTRAINT "version_media_position_check" CHECK ("position" >= 0);
ALTER TABLE "version_media" ADD CONSTRAINT "version_media_alt_check" CHECK (char_length("alt_fa") BETWEEN 1 AND 300 AND char_length("alt_en") BETWEEN 1 AND 300);
