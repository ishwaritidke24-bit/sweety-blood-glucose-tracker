-- Sweety – Blood Glucose Tracker PostgreSQL Schema
-- Safe to execute on a fresh database; avoids destructive table/data operations.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Reusable trigger function to keep updated_at current on row updates
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Normalize user email to trimmed lowercase before insert or update
CREATE OR REPLACE FUNCTION normalize_user_email()
RETURNS TRIGGER AS $$
BEGIN
  NEW.email := LOWER(TRIM(NEW.email));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL CHECK (LENGTH(TRIM(name)) > 0),
  email VARCHAR(255) NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_users_email UNIQUE (email),
  CONSTRAINT chk_users_email_normalized CHECK (email = LOWER(TRIM(email)) AND email <> '')
);

DROP TRIGGER IF EXISTS trg_users_normalize_email ON users;
CREATE TRIGGER trg_users_normalize_email
  BEFORE INSERT OR UPDATE OF email ON users
  FOR EACH ROW
  EXECUTE FUNCTION normalize_user_email();

DROP TRIGGER IF EXISTS trg_users_set_updated_at ON users;
CREATE TRIGGER trg_users_set_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- Glucose readings table
CREATE TABLE IF NOT EXISTS glucose_readings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  time_slot VARCHAR(32) NOT NULL,
  value INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_glucose_readings_time_slot CHECK (
    time_slot IN ('morning', 'after_breakfast', 'after_lunch', 'after_dinner')
  ),
  CONSTRAINT chk_glucose_readings_value_range CHECK (
    value >= 40 AND value <= 600
  ),
  CONSTRAINT uq_glucose_readings_user_date_slot UNIQUE (
    user_id,
    reading_date,
    time_slot
  )
);

-- Concurrency-safe enforcement of max 4 readings per user per date
CREATE OR REPLACE FUNCTION enforce_max_daily_readings()
RETURNS TRIGGER AS $$
DECLARE
  existing_count INTEGER;
BEGIN
  -- Serialize concurrent writes for the same (user_id, reading_date) within this transaction
  PERFORM pg_advisory_xact_lock(hashtext(NEW.user_id::text || ':' || NEW.reading_date::text));

  SELECT COUNT(*)
    INTO existing_count
    FROM glucose_readings
   WHERE user_id = NEW.user_id
     AND reading_date = NEW.reading_date
     AND id IS DISTINCT FROM NEW.id;

  IF existing_count >= 4 THEN
    RAISE EXCEPTION 'Maximum of 4 glucose readings per day reached for user % on %', NEW.user_id, NEW.reading_date
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_glucose_readings_max_daily ON glucose_readings;
CREATE TRIGGER trg_glucose_readings_max_daily
  BEFORE INSERT OR UPDATE OF user_id, reading_date ON glucose_readings
  FOR EACH ROW
  EXECUTE FUNCTION enforce_max_daily_readings();

DROP TRIGGER IF EXISTS trg_glucose_readings_set_updated_at ON glucose_readings;
CREATE TRIGGER trg_glucose_readings_set_updated_at
  BEFORE UPDATE ON glucose_readings
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- Index for efficient user + date range queries (daily, month-to-date, previous month)
CREATE INDEX IF NOT EXISTS idx_glucose_readings_user_date
  ON glucose_readings (user_id, reading_date DESC);
