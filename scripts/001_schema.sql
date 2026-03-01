-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  balance NUMERIC(12,2) DEFAULT 0,
  subscription_type TEXT DEFAULT NULL,           -- null | 'basic' | 'pro' | 'elite'
  subscription_expires_at TIMESTAMPTZ DEFAULT NULL,
  partnership_type TEXT DEFAULT NULL,            -- null | 'partner' | 'premium_partner'
  partnership_expires_at TIMESTAMPTZ DEFAULT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sessions for regular users (HttpOnly cookie)
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admins table
CREATE TABLE IF NOT EXISTS admins (
  id SERIAL PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Admin sessions
CREATE TABLE IF NOT EXISTS admin_sessions (
  id TEXT PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activation keys
CREATE TABLE IF NOT EXISTS activation_keys (
  id SERIAL PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL,                            -- 'subscription' | 'partnership' | 'balance'
  plan TEXT DEFAULT NULL,                        -- e.g. 'basic','pro','elite','partner','premium_partner'
  duration_days INTEGER DEFAULT NULL,
  balance_amount NUMERIC(12,2) DEFAULT NULL,
  is_used BOOLEAN DEFAULT FALSE,
  used_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  used_at TIMESTAMPTZ DEFAULT NULL,
  created_by INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activity log
CREATE TABLE IF NOT EXISTS activity_log (
  id SERIAL PRIMARY KEY,
  actor_type TEXT NOT NULL,                      -- 'user' | 'admin'
  actor_id INTEGER NOT NULL,
  action TEXT NOT NULL,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Plan prices (editable from admin panel)
CREATE TABLE IF NOT EXISTS plan_prices (
  id SERIAL PRIMARY KEY,
  plan_id TEXT UNIQUE NOT NULL,                  -- e.g. 'basic','pro','elite','partner','premium_partner'
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  price NUMERIC(12,2) NOT NULL,
  duration_days INTEGER NOT NULL DEFAULT 30,
  category TEXT NOT NULL DEFAULT 'subscription', -- 'subscription' | 'partnership'
  is_active BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed default plan prices
INSERT INTO plan_prices (plan_id, name, description, price, duration_days, category) VALUES
  ('basic',           'Basic',           'Basic subscription plan',          9.99,  30, 'subscription'),
  ('pro',             'Pro',             'Professional subscription plan',   24.99, 30, 'subscription'),
  ('elite',           'Elite',           'Elite subscription plan',          49.99, 30, 'subscription'),
  ('partner',         'Partner',         'Standard partnership plan',        99.99, 30, 'partnership'),
  ('premium_partner', 'Premium Partner', 'Premium partnership plan',        199.99, 30, 'partnership')
ON CONFLICT (plan_id) DO NOTHING;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_admin_id ON admin_sessions(admin_id);
CREATE INDEX IF NOT EXISTS idx_activation_keys_key ON activation_keys(key);
CREATE INDEX IF NOT EXISTS idx_activity_log_actor ON activity_log(actor_type, actor_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_created ON activity_log(created_at DESC);
