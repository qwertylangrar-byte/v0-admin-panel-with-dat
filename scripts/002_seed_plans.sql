-- Delete old placeholder seeds and insert correct plan IDs matching the payment page
DELETE FROM plan_prices WHERE plan_id IN ('basic', 'pro', 'elite', 'partner', 'premium_partner');

INSERT INTO plan_prices (plan_id, name, description, price, duration_days, category) VALUES
  ('3days',       'Starter (3 Days)',   'Perfect for a quick test drive.',                             39,  3,   'subscription'),
  ('7days',       'Popular (7 Days)',   'Most chosen by active users.',                                59,  7,   'subscription'),
  ('15days',      'Pro (15 Days)',      'Full power for two weeks.',                                   89,  15,  'subscription'),
  ('30days',      'Max (30 Days)',      'A full month of full control.',                               149, 30,  'subscription'),
  ('6months',     'Best Value',         'Half a year of uninterrupted access.',                        499, 180, 'subscription'),
  ('partnership', 'Partnership',        'Full REST API access. $210 fee credited to balance.',         210, 0,   'partnership')
ON CONFLICT (plan_id) DO UPDATE
  SET name = EXCLUDED.name,
      description = EXCLUDED.description,
      price = EXCLUDED.price,
      duration_days = EXCLUDED.duration_days,
      category = EXCLUDED.category,
      updated_at = NOW();
