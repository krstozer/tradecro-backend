-- Rollback: 007_seed_admin.sql

DELETE FROM users WHERE email = 'admin@tradecro.cronimet.com';
