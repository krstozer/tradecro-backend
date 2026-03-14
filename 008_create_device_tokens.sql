-- Migration: 007_seed_admin.sql
-- Creates the initial admin account.
-- Password hash below is bcrypt for 'changeme123' (cost factor 12).
-- IMPORTANT: Change this password immediately after first login.

INSERT INTO users (
  id,
  email,
  password_hash,
  role,
  company_name,
  country,
  is_active
) VALUES (
  gen_random_uuid(),
  'admin@tradecro.cronimet.com',
  '$2a$12$uMndYGCvJKKmiAkA9eTZJOxHkjKd5BHqkLDi8a5iK3pE5HWjGGdCa',  -- 'changeme123'
  'admin',
  'CRONIMET',
  'Germany',
  TRUE
)
ON CONFLICT (email) DO NOTHING;
