ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS discount_type VARCHAR(10) NOT NULL DEFAULT 'percent';
ALTER TABLE promo_codes ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10,2) DEFAULT NULL;
-- discount_type = 'percent' -> uses discount_percent column
-- discount_type = 'flat'    -> uses discount_amount column (dollars off)
