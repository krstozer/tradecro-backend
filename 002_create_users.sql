-- Migration: 001_create_enums.sql
-- Creates all shared ENUM types used across tables.
-- Must run before any table creation.

CREATE TYPE user_role       AS ENUM ('supplier', 'trader', 'admin');
CREATE TYPE post_type       AS ENUM ('offer', 'request');
CREATE TYPE post_status     AS ENUM ('pending', 'approved', 'rejected', 'closed');
CREATE TYPE author_role     AS ENUM ('supplier', 'trader');
CREATE TYPE feedback_type   AS ENUM ('interest', 'question');
