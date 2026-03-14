-- Migration: 004_create_feedbacks.sql
-- Records trader responses (interest or questions) on approved posts.
-- Used by the matching algorithm to infer trader preferences from past activity.

CREATE TABLE feedbacks (
  id          UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id     UUID           NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  trader_id   UUID           NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        feedback_type  NOT NULL,
  message     TEXT,
  created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW(),

  -- A trader can only send one feedback per post (prevent spam)
  CONSTRAINT uq_feedback_trader_post UNIQUE (trader_id, post_id)
);

-- Matching algorithm: load all feedbacks for a set of traders
CREATE INDEX idx_feedbacks_trader_id   ON feedbacks(trader_id);

-- Matching algorithm: filter by recency (90-day activity window)
CREATE INDEX idx_feedbacks_created_at  ON feedbacks(created_at DESC);

-- Post detail view: show all feedback on a post
CREATE INDEX idx_feedbacks_post_id     ON feedbacks(post_id);
