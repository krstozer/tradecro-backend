-- Migration: 002_create_users.sql
-- Core users table. Supports supplier, trader, and admin roles.
-- Suppliers are linked to a single trader via linked_trader_id.

CREATE TABLE users (
  id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  email             VARCHAR(255)  NOT NULL UNIQUE,
  password_hash     VARCHAR(255)  NOT NULL,
  role              user_role     NOT NULL,
  company_name      VARCHAR(255),
  country           VARCHAR(100),
  is_active         BOOLEAN       NOT NULL DEFAULT FALSE,  -- Activated by admin after review
  linked_trader_id  UUID          REFERENCES users(id) ON DELETE SET NULL,
  created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Fast lookup by email (used on every login)
CREATE INDEX idx_users_email         ON users(email);

-- Fast lookup of all suppliers under a trader
CREATE INDEX idx_users_linked_trader ON users(linked_trader_id);

-- Fast lookup of active traders (used by matching algorithm)
CREATE INDEX idx_users_role_active   ON users(role, is_active);
