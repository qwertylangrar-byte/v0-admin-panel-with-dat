-- payments: main payment records
CREATE TABLE IF NOT EXISTS payments (
  id                  SERIAL PRIMARY KEY,
  user_id             INTEGER REFERENCES users(id) ON DELETE SET NULL,
  plan_id             TEXT NOT NULL,
  amount_usd          NUMERIC(10,2) NOT NULL,
  coin                TEXT NOT NULL,          -- btc | eth | ltc | usdt
  network             TEXT,                   -- trc20 | bep20 | erc20 | null
  pay_to_address      TEXT NOT NULL,          -- current active address
  payment_count       INTEGER NOT NULL DEFAULT 0,   -- 0=waiting, 1=first received, 2=paid
  status              TEXT NOT NULL DEFAULT 'WAIT', -- WAIT | PAID | EXPIRED
  first_tx_hash       TEXT,
  second_tx_hash      TEXT,
  promo_code          TEXT,
  discount_amount     NUMERIC(10,2) DEFAULT 0,
  email               TEXT,
  device_fingerprint  TEXT,
  order_id            TEXT UNIQUE,
  created_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- payment_address_history: tracks address swaps per payment
CREATE TABLE IF NOT EXISTS payment_address_history (
  id                  SERIAL PRIMARY KEY,
  payment_id          INTEGER NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
  original_address    TEXT NOT NULL,
  replaced_address    TEXT,                   -- set after first payment received
  created_at          TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- processed_tx: prevent double-crediting same tx hash
CREATE TABLE IF NOT EXISTS processed_transactions (
  id          SERIAL PRIMARY KEY,
  tx_hash     TEXT NOT NULL UNIQUE,
  payment_id  INTEGER REFERENCES payments(id) ON DELETE SET NULL,
  coin        TEXT NOT NULL,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- crypto_addresses: primary/secondary address pool per coin/network
CREATE TABLE IF NOT EXISTS crypto_addresses (
  id          SERIAL PRIMARY KEY,
  coin        TEXT NOT NULL,       -- btc | eth | ltc | usdt
  network     TEXT,                -- trc20 | bep20 | erc20 | null
  address     TEXT NOT NULL,
  type        TEXT NOT NULL,       -- primary | secondary
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed default addresses (primary + secondary for each coin)
INSERT INTO crypto_addresses (coin, network, address, type) VALUES
  ('btc',  NULL,    'bc1qfdtx08z75z6kjjjw5g5kqafy30dayqxr5646z4',  'primary'),
  ('btc',  NULL,    'bc1qm8q9hvknjc6jl9yzdjm58aqgvgnpqs2rl7vuvk',  'secondary'),
  ('eth',  NULL,    '0xe4718aB7Da45aE6CBbf4Be2E21644890acb928F7',   'primary'),
  ('eth',  NULL,    '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',   'secondary'),
  ('ltc',  NULL,    'ltc1qc83lh7zn2ez0x0sd5lsvc2yhxax56vpf80dkqx', 'primary'),
  ('ltc',  NULL,    'ltc1q5y4za8jqxqzkmcpqkzf2q8qzd8g3e3l9wlk9m',  'secondary'),
  ('usdt', 'trc20', 'TTqmJp1TNs6ZxBfEfi2Zfr1h9DGeT4TEt8',           'primary'),
  ('usdt', 'trc20', 'TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE',           'secondary'),
  ('usdt', 'bep20', '0xe4718aB7Da45aE6CBbf4Be2E21644890acb928F7',   'primary'),
  ('usdt', 'bep20', '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',   'secondary'),
  ('usdt', 'erc20', '0xe4718aB7Da45aE6CBbf4Be2E21644890acb928F7',   'primary'),
  ('usdt', 'erc20', '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',   'secondary')
ON CONFLICT DO NOTHING;

-- Index for fast polling
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payment_address_history_payment_id ON payment_address_history(payment_id);
CREATE INDEX IF NOT EXISTS idx_processed_transactions_hash ON processed_transactions(tx_hash);
