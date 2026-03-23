-- Seed / update all primary and secondary crypto addresses
-- Run this to set the live addresses used in checkout

DELETE FROM crypto_addresses;

INSERT INTO crypto_addresses (coin, network, address, type, is_active) VALUES
  -- BTC
  ('btc',  NULL,    'bc1qgyywcapyqspmauqxseg4pcupqg9rsxhgxds9tx',                                                 'primary',   true),
  ('btc',  NULL,    'bc1qgw6zf0kak65xd6ed66jhnetwatsnznur8zptn3',                                                 'secondary', true),
  -- ETH
  ('eth',  NULL,    '0xcffe226015fdfe2044e82fd2d1442e15cf9a3cf4',                                                  'primary',   true),
  ('eth',  NULL,    '0x2edc8af6ac6b2e7780fda39149f96427a2e6c000',                                                  'secondary', true),
  -- USDT ERC-20
  ('usdt', 'erc20', '0xcffe226015fdfe2044e82fd2d1442e15cf9a3cf4',                                                  'primary',   true),
  ('usdt', 'erc20', '0x2edc8af6ac6b2e7780fda39149f96427a2e6c000',                                                  'secondary', true),
  -- USDT TRC-20
  ('usdt', 'trc20', 'TUj9Xw5ucKWKXTqyWuht2dYFYbaLqrjDCS',                                                        'primary',   true),
  ('usdt', 'trc20', 'TUouurVv4y5BAFRnPYsRzbm2D1QxbqTVj9',                                                        'secondary', true),
  -- USDT BEP-20
  ('usdt', 'bep20', '0xcffe226015fdfe2044e82fd2d1442e15cf9a3cf4',                                                  'primary',   true),
  ('usdt', 'bep20', '0x2edc8af6ac6b2e7780fda39149f96427a2e6c000',                                                  'secondary', true),
  -- LTC
  ('ltc',  NULL,    'ltc1qje42z0u59e6whd6utshpf6q688d3jg5aff7qtr',                                               'primary',   true),
  ('ltc',  NULL,    'ltc1qchmqp2jn28h4myr0xcjqfpdvppcnpj72l4hx6z',                                               'secondary', true),
  -- TON
  ('ton',  NULL,    'UQCYihMKrRT9wNqzSB3IkRYIY96z5ufPKE4CQ8ryfx0-dk4k',                                          'primary',   true),
  ('ton',  NULL,    'UQC9ajBHQUEAGGdfhycHo3REQkXsCGbGwILpETOKGqtdyyAN',                                           'secondary', true),
  -- XMR
  ('xmr',  NULL,    '89dMyE6C3nvPjDRoAH4qmNVPRJPWN8iDxhZAPZCrUnbgj7zDw9V58hJFsdZPWL7XVGasNR1owq9VG9DynuiX2gJpTMcRkmg', 'primary',   true),
  ('xmr',  NULL,    '82mHL1GjfUSi86rLfzucKkCE4j7jiAPTc7MXJ4yZL6noSbwk5GDSyiHZodUzVgmYyQh8FxB9H84Q5JQSE9YrRBGSHYAuXQo', 'secondary', true),
  -- SOL
  ('sol',  NULL,    '4YdBXqhYaMzoPdQZskWXrg7o4edsrYZspJzSbaTagr3x',                                               'primary',   true),
  ('sol',  NULL,    'DngdsEFNZastzjip1rDHmCmer9B3DpZadi8HWkBxYKSD',                                               'secondary', true);
