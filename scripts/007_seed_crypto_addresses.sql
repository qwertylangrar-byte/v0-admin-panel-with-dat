-- Seed / update all primary and secondary crypto addresses
-- Run this to set the live addresses used in checkout

INSERT INTO crypto_addresses (coin, network, address_type, address) VALUES
  -- BTC
  ('btc',  NULL,    'primary',   'bc1qgyywcapyqspmauqxseg4pcupqg9rsxhgxds9tx'),
  ('btc',  NULL,    'secondary', 'bc1qgw6zf0kak65xd6ed66jhnetwatsnznur8zptn3'),
  -- ETH
  ('eth',  NULL,    'primary',   '0xcffe226015fdfe2044e82fd2d1442e15cf9a3cf4'),
  ('eth',  NULL,    'secondary', '0x2edc8af6ac6b2e7780fda39149f96427a2e6c000'),
  -- USDT ERC-20
  ('usdt', 'erc20', 'primary',   '0xcffe226015fdfe2044e82fd2d1442e15cf9a3cf4'),
  ('usdt', 'erc20', 'secondary', '0x2edc8af6ac6b2e7780fda39149f96427a2e6c000'),
  -- USDT TRC-20
  ('usdt', 'trc20', 'primary',   'TUj9Xw5ucKWKXTqyWuht2dYFYbaLqrjDCS'),
  ('usdt', 'trc20', 'secondary', 'TUouurVv4y5BAFRnPYsRzbm2D1QxbqTVj9'),
  -- USDT BEP-20
  ('usdt', 'bep20', 'primary',   '0xcffe226015fdfe2044e82fd2d1442e15cf9a3cf4'),
  ('usdt', 'bep20', 'secondary', '0x2edc8af6ac6b2e7780fda39149f96427a2e6c000'),
  -- LTC
  ('ltc',  NULL,    'primary',   'ltc1qje42z0u59e6whd6utshpf6q688d3jg5aff7qtr'),
  ('ltc',  NULL,    'secondary', 'ltc1qchmqp2jn28h4myr0xcjqfpdvppcnpj72l4hx6z'),
  -- TON
  ('ton',  NULL,    'primary',   'UQCYihMKrRT9wNqzSB3IkRYIY96z5ufPKE4CQ8ryfx0-dk4k'),
  ('ton',  NULL,    'secondary', 'UQC9ajBHQUEAGGdfhycHo3REQkXsCGbGwILpETOKGqtdyyAN'),
  -- XMR
  ('xmr',  NULL,    'primary',   '89dMyE6C3nvPjDRoAH4qmNVPRJPWN8iDxhZAPZCrUnbgj7zDw9V58hJFsdZPWL7XVGasNR1owq9VG9DynuiX2gJpTMcRkmg'),
  ('xmr',  NULL,    'secondary', '82mHL1GjfUSi86rLfzucKkCE4j7jiAPTc7MXJ4yZL6noSbwk5GDSyiHZodUzVgmYyQh8FxB9H84Q5JQSE9YrRBGSHYAuXQo'),
  -- SOL
  ('sol',  NULL,    'primary',   '4YdBXqhYaMzoPdQZskWXrg7o4edsrYZspJzSbaTagr3x'),
  ('sol',  NULL,    'secondary', 'DngdsEFNZastzjip1rDHmCmer9B3DpZadi8HWkBxYKSD')

ON CONFLICT (coin, network, address_type)
DO UPDATE SET
  address    = EXCLUDED.address,
  updated_at = now();
