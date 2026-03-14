-- Rollback: 006_updated_at_trigger.sql

DROP TRIGGER IF EXISTS trg_trader_preferences_updated_at ON trader_preferences;
DROP TRIGGER IF EXISTS trg_feedbacks_updated_at ON feedbacks;
DROP TRIGGER IF EXISTS trg_posts_updated_at ON posts;
DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
DROP FUNCTION IF EXISTS set_updated_at();
