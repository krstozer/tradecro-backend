-- Migration: 003_create_posts.sql
-- Stores offer and request posts created by suppliers and traders.
-- supplier_id is NULL when a trader authors the post directly.
-- photos is a PostgreSQL text array of S3 URLs.

CREATE TABLE posts (
  id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  type         post_type    NOT NULL,
  status       post_status  NOT NULL DEFAULT 'pending',
  material     VARCHAR(255) NOT NULL,
  quantity     FLOAT        NOT NULL,
  unit         VARCHAR(20)  NOT NULL DEFAULT 'MT',
  country      VARCHAR(100) NOT NULL,
  description  TEXT,
  photos       TEXT[]       NOT NULL DEFAULT '{}',
  supplier_id  UUID         REFERENCES users(id) ON DELETE SET NULL,  -- NULL for trader-authored posts
  author_role  author_role  NOT NULL DEFAULT 'supplier',
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Feed query: approved posts filtered by type/material/country
CREATE INDEX idx_posts_status          ON posts(status);
CREATE INDEX idx_posts_material        ON posts(material);
CREATE INDEX idx_posts_country         ON posts(country);
CREATE INDEX idx_posts_type_status     ON posts(type, status);

-- Matching algorithm: find posts by a supplier (for activity lookups)
CREATE INDEX idx_posts_supplier_id     ON posts(supplier_id);

-- Feed ordering
CREATE INDEX idx_posts_created_at      ON posts(created_at DESC);
