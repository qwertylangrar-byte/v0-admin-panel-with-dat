CREATE TABLE IF NOT EXISTS call_history (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER REFERENCES users(id) ON DELETE CASCADE,
  phone         TEXT NOT NULL,
  recipient_name TEXT,
  country_code  TEXT,
  duration_sec  INTEGER DEFAULT 0,
  status        TEXT DEFAULT 'completed',   -- completed | missed | failed
  voice_effect  TEXT DEFAULT 'none',
  captured_data JSONB,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_call_history_user_id ON call_history(user_id);
CREATE INDEX IF NOT EXISTS idx_call_history_created_at ON call_history(created_at DESC);
