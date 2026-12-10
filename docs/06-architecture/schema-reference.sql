-- Diyarpooy logical SQL design, PostgreSQL 16 target. NOT executed; use reviewed migrations.
CREATE TABLE users (
 id uuid PRIMARY KEY, email_normalized varchar(254) UNIQUE NOT NULL, password_hash text NOT NULL,
 display_name varchar(80) NOT NULL, locale text NOT NULL CHECK(locale IN ('fa','en')),
 role text NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')), verified_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE sessions (
 id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 token_hash text UNIQUE NOT NULL, csrf_secret text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 last_seen_at timestamptz NOT NULL DEFAULT now(), expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_user_idx ON sessions(user_id); CREATE INDEX sessions_expiry_idx ON sessions(expires_at);
CREATE TABLE auth_tokens (
 id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 token_hash text UNIQUE NOT NULL, purpose text NOT NULL CHECK(purpose IN ('verify','reset')),
 expires_at timestamptz NOT NULL, consumed_at timestamptz, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auth_tokens_user_idx ON auth_tokens(user_id,purpose); CREATE INDEX auth_tokens_expiry_idx ON auth_tokens(expires_at);
CREATE TABLE catalog (
 id uuid PRIMARY KEY, kind text NOT NULL CHECK(kind IN ('destination','category','place')), slug varchar(100) NOT NULL CHECK(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 destination_id uuid REFERENCES catalog(id) ON DELETE RESTRICT, category_id uuid REFERENCES catalog(id) ON DELETE RESTRICT,
 draft_version_id uuid, published_version_id uuid, revision integer NOT NULL DEFAULT 1 CHECK(revision>0),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(kind,slug), CHECK((kind='place' AND destination_id IS NOT NULL AND category_id IS NOT NULL) OR (kind<>'place' AND destination_id IS NULL AND category_id IS NULL))
);
CREATE TABLE catalog_versions (
 id uuid PRIMARY KEY, catalog_id uuid NOT NULL REFERENCES catalog(id) ON DELETE RESTRICT,
 content jsonb NOT NULL CHECK(jsonb_typeof(content)='object'), created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(catalog_id,id)
);
ALTER TABLE catalog ADD FOREIGN KEY(id,draft_version_id) REFERENCES catalog_versions(catalog_id,id) DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE catalog ADD FOREIGN KEY(id,published_version_id) REFERENCES catalog_versions(catalog_id,id) DEFERRABLE INITIALLY DEFERRED;
CREATE INDEX catalog_dest_idx ON catalog(destination_id); CREATE INDEX catalog_cat_idx ON catalog(category_id); CREATE INDEX catalog_pub_idx ON catalog(kind,published_version_id);
CREATE TABLE media (
 id uuid PRIMARY KEY, object_key text UNIQUE NOT NULL, mime text NOT NULL CHECK(mime IN ('image/jpeg','image/webp')),
 bytes integer NOT NULL CHECK(bytes>0), width integer NOT NULL CHECK(width>0), height integer NOT NULL CHECK(height>0), checksum text NOT NULL,
 source_url text NOT NULL, creator text NOT NULL, license text NOT NULL, attribution text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE version_media (
 version_id uuid NOT NULL REFERENCES catalog_versions(id) ON DELETE RESTRICT, media_id uuid NOT NULL REFERENCES media(id) ON DELETE RESTRICT,
 position integer NOT NULL CHECK(position>=0), alt_fa text NOT NULL, alt_en text NOT NULL,
 PRIMARY KEY(version_id,media_id), UNIQUE(version_id,position)
);
CREATE INDEX version_media_media_idx ON version_media(media_id);
CREATE TABLE favorites (
 user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, place_id uuid NOT NULL REFERENCES catalog(id) ON DELETE RESTRICT,
 created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(user_id,place_id)
);
CREATE TABLE trips (
 id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, destination_id uuid NOT NULL REFERENCES catalog(id) ON DELETE RESTRICT,
 title varchar(100) NOT NULL, start_date date NOT NULL, end_date date NOT NULL, revision integer NOT NULL DEFAULT 1 CHECK(revision>0),
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), CHECK(end_date-start_date BETWEEN 0 AND 29)
);
CREATE INDEX trips_owner_idx ON trips(user_id,created_at,id);
CREATE TABLE trip_days (
 id uuid PRIMARY KEY, trip_id uuid NOT NULL REFERENCES trips(id) ON DELETE CASCADE, day_date date NOT NULL, UNIQUE(trip_id,day_date)
);
CREATE TABLE trip_items (
 id uuid PRIMARY KEY, day_id uuid NOT NULL REFERENCES trip_days(id) ON DELETE CASCADE, place_id uuid NOT NULL REFERENCES catalog(id) ON DELETE RESTRICT,
 position integer NOT NULL CHECK(position BETWEEN 0 AND 19), UNIQUE(day_id,position) DEFERRABLE INITIALLY DEFERRED
);
CREATE INDEX trip_items_place_idx ON trip_items(place_id);
CREATE TABLE rate_limits (
 key_hash text NOT NULL, window_start timestamptz NOT NULL, count integer NOT NULL CHECK(count>=0), expires_at timestamptz NOT NULL,
 PRIMARY KEY(key_hash,window_start)
);
-- Application transaction guards enforce catalog kind, publication, ownership, date membership,
-- contiguous position, quotas, nonblank fields, media credit and localized schema. Test these explicitly.
-- Deletion ledger is independent of DB restore; see security and release runbook.
