-- KAPL 3.0 Final Team-Wise Squads & Owners Migration
-- Seeds all 64 Mens players (8 teams) and 17 Womens players (2 teams)

-- Remove unused Women's placeholder teams not in KAPL 3.0 final squads
DELETE FROM teams WHERE id IN ('w_a2', 'w_b2');

-- kapl-3-mens: a1 (Team 1 | Owner: SMITA | Captain: Sandeep Nirmal | 8 players | Spent: 7000 | Left: 0)
INSERT INTO teams (
  id, name, "group", primary_color, logo, players, initial_purse, remaining_purse,
  max_squad_size, player_count, captain_name, captain_player_id, captain_user_id,
  owner_name, owner_email, owner_user_id, tournament_id, created_at, updated_at
) VALUES (
  'a1', 'Team 1', 'A', '0 84% 60%', NULL, '[{"id":"p_m_t1_01","name":"Sandeep Nirmal","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/7f425916-a100-4220-a807-5a503c582cb2/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Left-arm orthodox","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_m_t1_02","name":"Anuj Nirmal","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/2ccc94fa-d5ac-47f0-b9c3-88259a69f272/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":1950,"auctionStatus":"sold"},{"id":"p_m_t1_03","name":"Rohit Deshmukh","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/c84d87d7-938f-46f7-a4f0-0cfac340d2db/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1420,"auctionStatus":"sold"},{"id":"p_m_t1_04","name":"Nishant Kulkarni","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/173eae2d-ce95-4587-b3d4-f0c72df920bf/photo","role":"batter","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1070,"auctionStatus":"sold"},{"id":"p_m_t1_05","name":"Sandeep Kulkarni","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":460,"auctionStatus":"sold"},{"id":"p_m_t1_06","name":"Siddhu Bharamgonde","photo":null,"role":"bowler","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":450,"auctionStatus":"sold"},{"id":"p_m_t1_07","name":"Ishaan Dixit","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/92eba01b-f124-4749-8c22-9a7efbbc4db3/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":350,"auctionStatus":"sold"},{"id":"p_m_t1_08","name":"Harshal Inamdar","photo":null,"role":"bowler","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":300,"auctionStatus":"sold"}]', 7000, 0,
  10, 8, 'Sandeep Nirmal', 'p_m_t1_01', NULL,
  'SMITA', NULL, NULL, 'kapl-3-mens', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  "group" = excluded."group",
  primary_color = excluded.primary_color,
  players = excluded.players,
  initial_purse = excluded.initial_purse,
  remaining_purse = excluded.remaining_purse,
  max_squad_size = excluded.max_squad_size,
  player_count = excluded.player_count,
  captain_name = excluded.captain_name,
  captain_player_id = excluded.captain_player_id,
  owner_name = excluded.owner_name,
  owner_email = excluded.owner_email,
  tournament_id = excluded.tournament_id,
  updated_at = excluded.updated_at;

INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t1_01', NULL, 'kapl-3-mens', 'a1', 'Sandeep Nirmal', 'all_rounder', 'Right-hand bat', 'Left-arm orthodox',
  NULL, '8975753119', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/7f425916-a100-4220-a807-5a503c582cb2/photo', 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t1_02', NULL, 'kapl-3-mens', 'a1', 'Anuj Nirmal', 'all_rounder', 'Right-hand bat', 'Right-arm off spin',
  NULL, '8308724900', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/2ccc94fa-d5ac-47f0-b9c3-88259a69f272/photo', 100, 1950, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t1_03', NULL, 'kapl-3-mens', 'a1', 'Rohit Deshmukh', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9767762135', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/c84d87d7-938f-46f7-a4f0-0cfac340d2db/photo', 100, 1420, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t1_04', NULL, 'kapl-3-mens', 'a1', 'Nishant Kulkarni', 'batter', 'Right-hand bat', 'Right-arm medium',
  NULL, '9604623623', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/173eae2d-ce95-4587-b3d4-f0c72df920bf/photo', 100, 1070, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t1_05', NULL, 'kapl-3-mens', 'a1', 'Sandeep Kulkarni', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9422042184', NULL, 100, 460, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t1_06', NULL, 'kapl-3-mens', 'a1', 'Siddhu Bharamgonde', 'bowler', 'Right-hand bat', 'Right-arm medium',
  NULL, '9850382575', NULL, 100, 450, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t1_07', NULL, 'kapl-3-mens', 'a1', 'Ishaan Dixit', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9423562537', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/92eba01b-f124-4749-8c22-9a7efbbc4db3/photo', 100, 350, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t1_08', NULL, 'kapl-3-mens', 'a1', 'Harshal Inamdar', 'bowler', 'Right-hand bat', 'Right-arm off spin',
  NULL, '9833153723', NULL, 100, 300, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;

-- kapl-3-mens: a2 (Team 2 | Owner: YASHRAJ | Captain: Santosh Bhurke | 8 players | Spent: 6690 | Left: 310)
INSERT INTO teams (
  id, name, "group", primary_color, logo, players, initial_purse, remaining_purse,
  max_squad_size, player_count, captain_name, captain_player_id, captain_user_id,
  owner_name, owner_email, owner_user_id, tournament_id, created_at, updated_at
) VALUES (
  'a2', 'Team 2', 'A', '174 72% 40%', NULL, '[{"id":"p_m_t2_01","name":"Santosh Bhurke","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/4dfef295-5e06-4b91-bddd-6f3245f15815/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_m_t2_02","name":"Akshaj Inamdar","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/36dfc7a1-c525-4352-9548-f59c898928de/photo","role":"all_rounder","battingStyle":"Left-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":3000,"auctionStatus":"sold"},{"id":"p_m_t2_03","name":"Yashraj Sane","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/f0d9ae43-b78f-4655-b756-d62d5db0bf70/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_m_t2_04","name":"Dr. Sachin Kale","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/d75222f3-ca14-4a26-b39d-99c0229701d4/photo","role":"batter","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":610,"auctionStatus":"sold"},{"id":"p_m_t2_05","name":"Rohan Chitnis","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/f66ab2ab-9574-483e-9a63-f62c04f3f3d2/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":500,"auctionStatus":"sold"},{"id":"p_m_t2_06","name":"Mandar Oak","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":260,"auctionStatus":"sold"},{"id":"p_m_t2_07","name":"Yeshwant Shinde","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":220,"auctionStatus":"sold"},{"id":"p_m_t2_08","name":"Vedant Thakar","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":100,"auctionStatus":"sold"}]', 7000, 310,
  10, 8, 'Santosh Bhurke', 'p_m_t2_01', NULL,
  'YASHRAJ', NULL, NULL, 'kapl-3-mens', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  "group" = excluded."group",
  primary_color = excluded.primary_color,
  players = excluded.players,
  initial_purse = excluded.initial_purse,
  remaining_purse = excluded.remaining_purse,
  max_squad_size = excluded.max_squad_size,
  player_count = excluded.player_count,
  captain_name = excluded.captain_name,
  captain_player_id = excluded.captain_player_id,
  owner_name = excluded.owner_name,
  owner_email = excluded.owner_email,
  tournament_id = excluded.tournament_id,
  updated_at = excluded.updated_at;

INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t2_01', NULL, 'kapl-3-mens', 'a2', 'Santosh Bhurke', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9823725789', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/4dfef295-5e06-4b91-bddd-6f3245f15815/photo', 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t2_02', NULL, 'kapl-3-mens', 'a2', 'Akshaj Inamdar', 'all_rounder', 'Left-hand bat', 'Right-arm off spin',
  NULL, '7774016081', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/36dfc7a1-c525-4352-9548-f59c898928de/photo', 100, 3000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t2_03', NULL, 'kapl-3-mens', 'a2', 'Yashraj Sane', 'all_rounder', 'Right-hand bat', 'Right-arm off spin',
  NULL, '8484827602', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/f0d9ae43-b78f-4655-b756-d62d5db0bf70/photo', 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t2_04', NULL, 'kapl-3-mens', 'a2', 'Dr. Sachin Kale', 'batter', 'Right-hand bat', 'Right-arm medium',
  NULL, '9890627125', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/d75222f3-ca14-4a26-b39d-99c0229701d4/photo', 100, 610, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t2_05', NULL, 'kapl-3-mens', 'a2', 'Rohan Chitnis', 'all_rounder', 'Right-hand bat', 'Right-arm off spin',
  NULL, '9769586086', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/f66ab2ab-9574-483e-9a63-f62c04f3f3d2/photo', 100, 500, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t2_06', NULL, 'kapl-3-mens', 'a2', 'Mandar Oak', 'all_rounder', 'Right-hand bat', 'Right-arm off spin',
  NULL, '8888833168', NULL, 100, 260, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t2_07', NULL, 'kapl-3-mens', 'a2', 'Yeshwant Shinde', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9702003516', NULL, 100, 220, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t2_08', NULL, 'kapl-3-mens', 'a2', 'Vedant Thakar', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9619681629', NULL, 100, 100, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;

-- kapl-3-mens: a3 (Team 3 | Owner: SWAPNIL | Captain: Mithil Bagal | 8 players | Spent: 6340 | Left: 660)
INSERT INTO teams (
  id, name, "group", primary_color, logo, players, initial_purse, remaining_purse,
  max_squad_size, player_count, captain_name, captain_player_id, captain_user_id,
  owner_name, owner_email, owner_user_id, tournament_id, created_at, updated_at
) VALUES (
  'a3', 'Team 3', 'A', '267 84% 51%', NULL, '[{"id":"p_m_t3_01","name":"Mithil Bagal","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/8efa8f77-7ae1-46d5-944b-064ecc03e9ef/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_m_t3_02","name":"Varad Chaudhari","photo":null,"role":"batter","battingStyle":"Right-hand bat","bowlingStyle":"None / Occasional","basePrice":100,"soldPrice":1320,"auctionStatus":"sold"},{"id":"p_m_t3_03","name":"Sushant Nilekar","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/519ab0d8-abf0-44a9-acc7-e92a01355713/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":1020,"auctionStatus":"sold"},{"id":"p_m_t3_04","name":"Swapnil Shah","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/a4988783-a9d7-4522-98d6-016eda689d15/photo","role":"batter","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_m_t3_05","name":"Aarah Karkare","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/6653cf8a-5a13-4f86-b2e6-b37d5cc9e35b/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":900,"auctionStatus":"sold"},{"id":"p_m_t3_06","name":"Aneesh Sangvikar","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/d1d49789-4fca-4a53-aeaf-e631d3b189df/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":690,"auctionStatus":"sold"},{"id":"p_m_t3_07","name":"Sanjay Harari","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/33941a7b-29f1-4654-83c4-b8cbc608cf27/photo","role":"batter","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":210,"auctionStatus":"sold"},{"id":"p_m_t3_08","name":"Rajesh Bhandarkar","photo":null,"role":"batter","battingStyle":"Right-hand bat","bowlingStyle":"None / Occasional","basePrice":100,"soldPrice":200,"auctionStatus":"sold"}]', 7000, 660,
  10, 8, 'Mithil Bagal', 'p_m_t3_01', NULL,
  'SWAPNIL', NULL, NULL, 'kapl-3-mens', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  "group" = excluded."group",
  primary_color = excluded.primary_color,
  players = excluded.players,
  initial_purse = excluded.initial_purse,
  remaining_purse = excluded.remaining_purse,
  max_squad_size = excluded.max_squad_size,
  player_count = excluded.player_count,
  captain_name = excluded.captain_name,
  captain_player_id = excluded.captain_player_id,
  owner_name = excluded.owner_name,
  owner_email = excluded.owner_email,
  tournament_id = excluded.tournament_id,
  updated_at = excluded.updated_at;

INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t3_01', NULL, 'kapl-3-mens', 'a3', 'Mithil Bagal', 'all_rounder', 'Right-hand bat', 'Right-arm off spin',
  NULL, '9822278501', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/8efa8f77-7ae1-46d5-944b-064ecc03e9ef/photo', 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t3_02', NULL, 'kapl-3-mens', 'a3', 'Varad Chaudhari', 'batter', 'Right-hand bat', 'None / Occasional',
  NULL, '7768048681', NULL, 100, 1320, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t3_03', NULL, 'kapl-3-mens', 'a3', 'Sushant Nilekar', 'all_rounder', 'Right-hand bat', 'Right-arm off spin',
  NULL, '9819703788', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/519ab0d8-abf0-44a9-acc7-e92a01355713/photo', 100, 1020, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t3_04', NULL, 'kapl-3-mens', 'a3', 'Swapnil Shah', 'batter', 'Right-hand bat', 'Right-arm medium',
  NULL, '9011037290', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/a4988783-a9d7-4522-98d6-016eda689d15/photo', 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t3_05', NULL, 'kapl-3-mens', 'a3', 'Aarah Karkare', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '8261915514', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/6653cf8a-5a13-4f86-b2e6-b37d5cc9e35b/photo', 100, 900, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t3_06', NULL, 'kapl-3-mens', 'a3', 'Aneesh Sangvikar', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9175166823', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/d1d49789-4fca-4a53-aeaf-e631d3b189df/photo', 100, 690, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t3_07', NULL, 'kapl-3-mens', 'a3', 'Sanjay Harari', 'batter', 'Right-hand bat', 'Right-arm medium',
  NULL, '9822089154', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/33941a7b-29f1-4654-83c4-b8cbc608cf27/photo', 100, 210, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t3_08', NULL, 'kapl-3-mens', 'a3', 'Rajesh Bhandarkar', 'batter', 'Right-hand bat', 'None / Occasional',
  NULL, '9423084352', NULL, 100, 200, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;

-- kapl-3-mens: a4 (Team 4 | Owner: MAYUR | Captain: Tushar Bankar | 8 players | Spent: 6260 | Left: 740)
INSERT INTO teams (
  id, name, "group", primary_color, logo, players, initial_purse, remaining_purse,
  max_squad_size, player_count, captain_name, captain_player_id, captain_user_id,
  owner_name, owner_email, owner_user_id, tournament_id, created_at, updated_at
) VALUES (
  'a4', 'Team 4', 'A', '222 47% 31%', NULL, '[{"id":"p_m_t4_01","name":"Tushar Bankar","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_m_t4_02","name":"Soham Bharamgonde","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":2700,"auctionStatus":"sold"},{"id":"p_m_t4_03","name":"Tejas Sohani","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm leg spin","basePrice":100,"soldPrice":1100,"auctionStatus":"sold"},{"id":"p_m_t4_04","name":"Sahil Patil","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/efb3732a-1c3a-4e92-9949-b1262ed9b223/photo","role":"bowler","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":700,"auctionStatus":"sold"},{"id":"p_m_t4_05","name":"Shrivallabh Vidyasagar","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm leg spin","basePrice":100,"soldPrice":250,"auctionStatus":"sold"},{"id":"p_m_t4_06","name":"Sachin Pandit","photo":null,"role":"batter","battingStyle":"Right-hand bat","bowlingStyle":"None / Occasional","basePrice":100,"soldPrice":250,"auctionStatus":"sold"},{"id":"p_m_t4_07","name":"Sagar Patankar","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/e56feb51-2d76-4a9b-b259-85fc487c5224/photo","role":"bowler","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":150,"auctionStatus":"sold"},{"id":"p_m_t4_08","name":"Vihang Marathe","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/3621cc42-10be-42eb-8fce-053165496763/photo","role":"all_rounder","battingStyle":"Left-hand bat","bowlingStyle":"Left-arm orthodox","basePrice":100,"soldPrice":110,"auctionStatus":"sold"}]', 7000, 740,
  10, 8, 'Tushar Bankar', 'p_m_t4_01', NULL,
  'MAYUR', NULL, NULL, 'kapl-3-mens', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  "group" = excluded."group",
  primary_color = excluded.primary_color,
  players = excluded.players,
  initial_purse = excluded.initial_purse,
  remaining_purse = excluded.remaining_purse,
  max_squad_size = excluded.max_squad_size,
  player_count = excluded.player_count,
  captain_name = excluded.captain_name,
  captain_player_id = excluded.captain_player_id,
  owner_name = excluded.owner_name,
  owner_email = excluded.owner_email,
  tournament_id = excluded.tournament_id,
  updated_at = excluded.updated_at;

INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t4_01', NULL, 'kapl-3-mens', 'a4', 'Tushar Bankar', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9881138320', NULL, 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t4_02', NULL, 'kapl-3-mens', 'a4', 'Soham Bharamgonde', 'all_rounder', 'Right-hand bat', 'Right-arm off spin',
  NULL, '7066792575', NULL, 100, 2700, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t4_03', NULL, 'kapl-3-mens', 'a4', 'Tejas Sohani', 'all_rounder', 'Right-hand bat', 'Right-arm leg spin',
  NULL, '9423012075', NULL, 100, 1100, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t4_04', NULL, 'kapl-3-mens', 'a4', 'Sahil Patil', 'bowler', 'Right-hand bat', 'Right-arm medium',
  NULL, '7517604585', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/efb3732a-1c3a-4e92-9949-b1262ed9b223/photo', 100, 700, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t4_05', NULL, 'kapl-3-mens', 'a4', 'Shrivallabh Vidyasagar', 'all_rounder', 'Right-hand bat', 'Right-arm leg spin',
  NULL, '8275087835', NULL, 100, 250, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t4_06', NULL, 'kapl-3-mens', 'a4', 'Sachin Pandit', 'batter', 'Right-hand bat', 'None / Occasional',
  NULL, '9325568624', NULL, 100, 250, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t4_07', NULL, 'kapl-3-mens', 'a4', 'Sagar Patankar', 'bowler', 'Right-hand bat', 'Right-arm medium',
  NULL, '9975498219', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/e56feb51-2d76-4a9b-b259-85fc487c5224/photo', 100, 150, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t4_08', NULL, 'kapl-3-mens', 'a4', 'Vihang Marathe', 'all_rounder', 'Left-hand bat', 'Left-arm orthodox',
  NULL, '9821228151', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/3621cc42-10be-42eb-8fce-053165496763/photo', 100, 110, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;

-- kapl-3-mens: b1 (Team 5 | Owner: Vijay Yelne & Anand Chitnis | Captain: Amol Dhondse | 8 players | Spent: 7000 | Left: 0)
INSERT INTO teams (
  id, name, "group", primary_color, logo, players, initial_purse, remaining_purse,
  max_squad_size, player_count, captain_name, captain_player_id, captain_user_id,
  owner_name, owner_email, owner_user_id, tournament_id, created_at, updated_at
) VALUES (
  'b1', 'Team 5', 'B', '43 96% 56%', NULL, '[{"id":"p_m_t5_01","name":"Amol Dhondse","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_m_t5_02","name":"Aryan Toro","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/f6c5890c-e61d-4487-92f6-1e46b8ceed3f/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":2500,"auctionStatus":"sold"},{"id":"p_m_t5_03","name":"Ashish Gaware","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1900,"auctionStatus":"sold"},{"id":"p_m_t5_04","name":"Sharvaraj Kaskar","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":530,"auctionStatus":"sold"},{"id":"p_m_t5_05","name":"Arin Nadgir","photo":null,"role":"all_rounder","battingStyle":"Left-hand bat","bowlingStyle":"Left-arm medium","basePrice":100,"soldPrice":510,"auctionStatus":"sold"},{"id":"p_m_t5_06","name":"Aarav Hrishikesh Ranade","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/2f63f87e-d212-4276-8aa7-59bd0c452293/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":260,"auctionStatus":"sold"},{"id":"p_m_t5_07","name":"Vijay Yelne","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/738cae53-3737-47bc-8c3e-6fb0d58f12ae/photo","role":"bowler","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":200,"auctionStatus":"sold"},{"id":"p_m_t5_08","name":"Achyut Kaivalya Kandalgaonkar","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/0c0ae9fa-407d-42af-a608-2d503d6dc690/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm leg spin","basePrice":100,"soldPrice":100,"auctionStatus":"sold"}]', 7000, 0,
  10, 8, 'Amol Dhondse', 'p_m_t5_01', NULL,
  'Vijay Yelne & Anand Chitnis', NULL, NULL, 'kapl-3-mens', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  "group" = excluded."group",
  primary_color = excluded.primary_color,
  players = excluded.players,
  initial_purse = excluded.initial_purse,
  remaining_purse = excluded.remaining_purse,
  max_squad_size = excluded.max_squad_size,
  player_count = excluded.player_count,
  captain_name = excluded.captain_name,
  captain_player_id = excluded.captain_player_id,
  owner_name = excluded.owner_name,
  owner_email = excluded.owner_email,
  tournament_id = excluded.tournament_id,
  updated_at = excluded.updated_at;

INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t5_01', NULL, 'kapl-3-mens', 'b1', 'Amol Dhondse', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9763357230', NULL, 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t5_02', NULL, 'kapl-3-mens', 'b1', 'Aryan Toro', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '8669600202', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/f6c5890c-e61d-4487-92f6-1e46b8ceed3f/photo', 100, 2500, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t5_03', NULL, 'kapl-3-mens', 'b1', 'Ashish Gaware', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9607131253', NULL, 100, 1900, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t5_04', NULL, 'kapl-3-mens', 'b1', 'Sharvaraj Kaskar', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '8007103007', NULL, 100, 530, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t5_05', NULL, 'kapl-3-mens', 'b1', 'Arin Nadgir', 'all_rounder', 'Left-hand bat', 'Left-arm medium',
  NULL, '9834216169', NULL, 100, 510, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t5_06', NULL, 'kapl-3-mens', 'b1', 'Aarav Hrishikesh Ranade', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9607097217', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/2f63f87e-d212-4276-8aa7-59bd0c452293/photo', 100, 260, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t5_07', NULL, 'kapl-3-mens', 'b1', 'Vijay Yelne', 'bowler', 'Right-hand bat', 'Right-arm off spin',
  NULL, '9822041082', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/738cae53-3737-47bc-8c3e-6fb0d58f12ae/photo', 100, 200, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t5_08', NULL, 'kapl-3-mens', 'b1', 'Achyut Kaivalya Kandalgaonkar', 'all_rounder', 'Right-hand bat', 'Right-arm leg spin',
  NULL, '9850884211', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/0c0ae9fa-407d-42af-a608-2d503d6dc690/photo', 100, 100, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;

-- kapl-3-mens: b2 (Team 6 | Owner: SHRADHA | Captain: Vishal Chaudhari | 8 players | Spent: 6870 | Left: 130)
INSERT INTO teams (
  id, name, "group", primary_color, logo, players, initial_purse, remaining_purse,
  max_squad_size, player_count, captain_name, captain_player_id, captain_user_id,
  owner_name, owner_email, owner_user_id, tournament_id, created_at, updated_at
) VALUES (
  'b2', 'Team 6', 'B', '199 89% 48%', NULL, '[{"id":"p_m_t6_01","name":"Vishal Chaudhari","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/4196bf92-201f-4329-864a-ea3a80b31411/photo","role":"all_rounder","battingStyle":"Left-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_m_t6_02","name":"Hrishikesh Ranade","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/292d13d6-cb91-4b7a-aca0-de0005c764aa/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":2000,"auctionStatus":"sold"},{"id":"p_m_t6_03","name":"Ojas Natu","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/91547236-b479-4d49-bba1-87baa055201f/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1210,"auctionStatus":"sold"},{"id":"p_m_t6_04","name":"Rohit Doshi","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1020,"auctionStatus":"sold"},{"id":"p_m_t6_05","name":"Ishan Deshpande","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":510,"auctionStatus":"sold"},{"id":"p_m_t6_06","name":"Shivaansh Chitnis","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/1461a7f5-862f-4f4f-9616-a3c02f37715b/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":400,"auctionStatus":"sold"},{"id":"p_m_t6_07","name":"Adwait Bhurke","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/7f04b45d-c254-4c63-8224-3360b2cc041e/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":380,"auctionStatus":"sold"},{"id":"p_m_t6_08","name":"Mahesh Kulkarni","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":350,"auctionStatus":"sold"}]', 7000, 130,
  10, 8, 'Vishal Chaudhari', 'p_m_t6_01', NULL,
  'SHRADHA', NULL, NULL, 'kapl-3-mens', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  "group" = excluded."group",
  primary_color = excluded.primary_color,
  players = excluded.players,
  initial_purse = excluded.initial_purse,
  remaining_purse = excluded.remaining_purse,
  max_squad_size = excluded.max_squad_size,
  player_count = excluded.player_count,
  captain_name = excluded.captain_name,
  captain_player_id = excluded.captain_player_id,
  owner_name = excluded.owner_name,
  owner_email = excluded.owner_email,
  tournament_id = excluded.tournament_id,
  updated_at = excluded.updated_at;

INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t6_01', NULL, 'kapl-3-mens', 'b2', 'Vishal Chaudhari', 'all_rounder', 'Left-hand bat', 'Right-arm medium',
  NULL, '9960895926', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/4196bf92-201f-4329-864a-ea3a80b31411/photo', 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t6_02', NULL, 'kapl-3-mens', 'b2', 'Hrishikesh Ranade', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9860097217', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/292d13d6-cb91-4b7a-aca0-de0005c764aa/photo', 100, 2000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t6_03', NULL, 'kapl-3-mens', 'b2', 'Ojas Natu', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9028787739', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/91547236-b479-4d49-bba1-87baa055201f/photo', 100, 1210, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t6_04', NULL, 'kapl-3-mens', 'b2', 'Rohit Doshi', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9834553511', NULL, 100, 1020, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t6_05', NULL, 'kapl-3-mens', 'b2', 'Ishan Deshpande', 'all_rounder', 'Right-hand bat', 'Right-arm off spin',
  NULL, '9503017822', NULL, 100, 510, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t6_06', NULL, 'kapl-3-mens', 'b2', 'Shivaansh Chitnis', 'all_rounder', 'Right-hand bat', 'Right-arm off spin',
  NULL, '88668842520', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/1461a7f5-862f-4f4f-9616-a3c02f37715b/photo', 100, 400, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t6_07', NULL, 'kapl-3-mens', 'b2', 'Adwait Bhurke', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '7558793206', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/7f04b45d-c254-4c63-8224-3360b2cc041e/photo', 100, 380, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t6_08', NULL, 'kapl-3-mens', 'b2', 'Mahesh Kulkarni', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '7499571507', NULL, 100, 350, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;

-- kapl-3-mens: b3 (Team 7 | Owner: ANAND | Captain: Virendra Nadgir | 8 players | Spent: 7000 | Left: 0)
INSERT INTO teams (
  id, name, "group", primary_color, logo, players, initial_purse, remaining_purse,
  max_squad_size, player_count, captain_name, captain_player_id, captain_user_id,
  owner_name, owner_email, owner_user_id, tournament_id, created_at, updated_at
) VALUES (
  'b3', 'Team 7', 'B', '280 68% 51%', NULL, '[{"id":"p_m_t7_01","name":"Virendra Nadgir","photo":null,"role":"all_rounder","battingStyle":"Left-hand bat","bowlingStyle":"Left-arm medium","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_m_t7_02","name":"Atiksh Pathak","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/89d4f804-1fec-436b-be7c-084384fac5e2/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":2000,"auctionStatus":"sold"},{"id":"p_m_t7_03","name":"Vrushal Inamdar","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/2982d32a-9655-477e-bd94-f2441d1353e3/photo","role":"wicket_keeper","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm leg spin","basePrice":100,"soldPrice":1030,"auctionStatus":"sold"},{"id":"p_m_t7_04","name":"Anandsagar Mohan Shiralkar","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_m_t7_05","name":"Anant Natu","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":610,"auctionStatus":"sold"},{"id":"p_m_t7_06","name":"Vedant Kaskar","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":560,"auctionStatus":"sold"},{"id":"p_m_t7_07","name":"Manish Raje","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/7b894a5a-80ec-4c19-a275-2cd2249ffd6c/photo","role":"batter","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":550,"auctionStatus":"sold"},{"id":"p_m_t7_08","name":"Rihan Anandsagar Shiralkar","photo":null,"role":"all_rounder","battingStyle":"Left-hand bat","bowlingStyle":"Left-arm medium","basePrice":100,"soldPrice":250,"auctionStatus":"sold"}]', 7000, 0,
  10, 8, 'Virendra Nadgir', 'p_m_t7_01', NULL,
  'ANAND', NULL, NULL, 'kapl-3-mens', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  "group" = excluded."group",
  primary_color = excluded.primary_color,
  players = excluded.players,
  initial_purse = excluded.initial_purse,
  remaining_purse = excluded.remaining_purse,
  max_squad_size = excluded.max_squad_size,
  player_count = excluded.player_count,
  captain_name = excluded.captain_name,
  captain_player_id = excluded.captain_player_id,
  owner_name = excluded.owner_name,
  owner_email = excluded.owner_email,
  tournament_id = excluded.tournament_id,
  updated_at = excluded.updated_at;

INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t7_01', NULL, 'kapl-3-mens', 'b3', 'Virendra Nadgir', 'all_rounder', 'Left-hand bat', 'Left-arm medium',
  NULL, '9922979979', NULL, 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t7_02', NULL, 'kapl-3-mens', 'b3', 'Atiksh Pathak', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '8999409597', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/89d4f804-1fec-436b-be7c-084384fac5e2/photo', 100, 2000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t7_03', NULL, 'kapl-3-mens', 'b3', 'Vrushal Inamdar', 'wicket_keeper', 'Right-hand bat', 'Right-arm leg spin',
  NULL, '9922415458', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/2982d32a-9655-477e-bd94-f2441d1353e3/photo', 100, 1030, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t7_04', NULL, 'kapl-3-mens', 'b3', 'Anandsagar Mohan Shiralkar', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '8888766006', NULL, 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t7_05', NULL, 'kapl-3-mens', 'b3', 'Anant Natu', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '7276097477', NULL, 100, 610, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t7_06', NULL, 'kapl-3-mens', 'b3', 'Vedant Kaskar', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9119433007', NULL, 100, 560, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t7_07', NULL, 'kapl-3-mens', 'b3', 'Manish Raje', 'batter', 'Right-hand bat', 'Right-arm medium',
  NULL, '9423380390', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/7b894a5a-80ec-4c19-a275-2cd2249ffd6c/photo', 100, 550, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t7_08', NULL, 'kapl-3-mens', 'b3', 'Rihan Anandsagar Shiralkar', 'all_rounder', 'Left-hand bat', 'Left-arm medium',
  NULL, '8888766006', NULL, 100, 250, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;

-- kapl-3-mens: b4 (Team 8 | Owner: Anand Kelkar and Amol Pande | Captain: Yogesh Bhagwat | 8 players | Spent: 7000 | Left: 0)
INSERT INTO teams (
  id, name, "group", primary_color, logo, players, initial_purse, remaining_purse,
  max_squad_size, player_count, captain_name, captain_player_id, captain_user_id,
  owner_name, owner_email, owner_user_id, tournament_id, created_at, updated_at
) VALUES (
  'b4', 'Team 8', 'B', '25 95% 53%', NULL, '[{"id":"p_m_t8_01","name":"Yogesh Bhagwat","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Left-arm medium","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_m_t8_02","name":"Aayush Daflapurkar","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/ab38bd83-30b0-4507-a8f7-85e9bcd9b81f/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":2020,"auctionStatus":"sold"},{"id":"p_m_t8_03","name":"Parth Kulkarni","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1080,"auctionStatus":"sold"},{"id":"p_m_t8_04","name":"Amol Pande","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_m_t8_05","name":"Rohan Doshi","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/915479bd-5cbc-4eea-898f-ea53c3e9ed3e/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":700,"auctionStatus":"sold"},{"id":"p_m_t8_06","name":"Vasant Marathe","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/1a438621-94c8-45e9-bc7a-cbad03012968/photo","role":"batter","battingStyle":"Left-hand bat","bowlingStyle":"Left-arm orthodox","basePrice":100,"soldPrice":620,"auctionStatus":"sold"},{"id":"p_m_t8_07","name":"Sanjay Angal","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/93b1f5eb-ce37-4980-a32b-963d3bbdd36b/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm off spin","basePrice":100,"soldPrice":480,"auctionStatus":"sold"},{"id":"p_m_t8_08","name":"Arjun Hrishikesh Ranade","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/eb66c744-ec96-4eca-b936-47c80d2ebb69/photo","role":"all_rounder","battingStyle":"Left-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":100,"auctionStatus":"sold"}]', 7000, 0,
  10, 8, 'Yogesh Bhagwat', 'p_m_t8_01', NULL,
  'Anand Kelkar and Amol Pande', NULL, NULL, 'kapl-3-mens', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  "group" = excluded."group",
  primary_color = excluded.primary_color,
  players = excluded.players,
  initial_purse = excluded.initial_purse,
  remaining_purse = excluded.remaining_purse,
  max_squad_size = excluded.max_squad_size,
  player_count = excluded.player_count,
  captain_name = excluded.captain_name,
  captain_player_id = excluded.captain_player_id,
  owner_name = excluded.owner_name,
  owner_email = excluded.owner_email,
  tournament_id = excluded.tournament_id,
  updated_at = excluded.updated_at;

INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t8_01', NULL, 'kapl-3-mens', 'b4', 'Yogesh Bhagwat', 'all_rounder', 'Right-hand bat', 'Left-arm medium',
  NULL, '9833737568', NULL, 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t8_02', NULL, 'kapl-3-mens', 'b4', 'Aayush Daflapurkar', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9175923432', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/ab38bd83-30b0-4507-a8f7-85e9bcd9b81f/photo', 100, 2020, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t8_03', NULL, 'kapl-3-mens', 'b4', 'Parth Kulkarni', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9518308722', NULL, 100, 1080, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t8_04', NULL, 'kapl-3-mens', 'b4', 'Amol Pande', 'all_rounder', 'Right-hand bat', 'Right-arm off spin',
  NULL, '9823310361', NULL, 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t8_05', NULL, 'kapl-3-mens', 'b4', 'Rohan Doshi', 'all_rounder', 'Right-hand bat', 'Right-arm off spin',
  NULL, '9325712554', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/915479bd-5cbc-4eea-898f-ea53c3e9ed3e/photo', 100, 700, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t8_06', NULL, 'kapl-3-mens', 'b4', 'Vasant Marathe', 'batter', 'Left-hand bat', 'Left-arm orthodox',
  NULL, '8411942323', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/1a438621-94c8-45e9-bc7a-cbad03012968/photo', 100, 620, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t8_07', NULL, 'kapl-3-mens', 'b4', 'Sanjay Angal', 'all_rounder', 'Right-hand bat', 'Right-arm off spin',
  NULL, '8983074341', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/93b1f5eb-ce37-4980-a32b-963d3bbdd36b/photo', 100, 480, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_m_t8_08', NULL, 'kapl-3-mens', 'b4', 'Arjun Hrishikesh Ranade', 'all_rounder', 'Left-hand bat', 'Right-arm medium',
  NULL, '9860097217', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/eb66c744-ec96-4eca-b936-47c80d2ebb69/photo', 100, 100, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;

-- kapl-3-womens: w_a1 (Team 1 | Owner: SANJAY | Captain: Rajashree Doshi | 9 players | Spent: 6780 | Left: 220)
INSERT INTO teams (
  id, name, "group", primary_color, logo, players, initial_purse, remaining_purse,
  max_squad_size, player_count, captain_name, captain_player_id, captain_user_id,
  owner_name, owner_email, owner_user_id, tournament_id, created_at, updated_at
) VALUES (
  'w_a1', 'Team 1', 'A', '326 78% 60%', NULL, '[{"id":"p_w_t1_01","name":"Rajashree Doshi","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_w_t1_02","name":"Rashmi Vidyasagar","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"None / Occasional","basePrice":100,"soldPrice":1350,"auctionStatus":"sold"},{"id":"p_w_t1_03","name":"Monica Limaye","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/857b7a9c-c476-4170-91d5-f3e30e24025d/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1100,"auctionStatus":"sold"},{"id":"p_w_t1_04","name":"Ketaki Dixit","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1080,"auctionStatus":"sold"},{"id":"p_w_t1_05","name":"Riya Patwardhan","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_w_t1_06","name":"Sara Harari","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"None / Occasional","basePrice":100,"soldPrice":400,"auctionStatus":"sold"},{"id":"p_w_t1_07","name":"Aaradhya Pande","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/94486469-2efa-4231-bf98-343d2889ad3f/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":380,"auctionStatus":"sold"},{"id":"p_w_t1_08","name":"Renuka Bhave","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/31ee32f0-d3e4-4353-b0a8-ccb16955731a/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"None / Occasional","basePrice":100,"soldPrice":250,"auctionStatus":"sold"},{"id":"p_w_t1_09","name":"Adv. Sonam Gaware","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/2e0e0cae-2cca-4bce-a6ba-b226da419045/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":220,"auctionStatus":"sold"}]', 7000, 220,
  10, 9, 'Rajashree Doshi', 'p_w_t1_01', NULL,
  'SANJAY', NULL, NULL, 'kapl-3-womens', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  "group" = excluded."group",
  primary_color = excluded.primary_color,
  players = excluded.players,
  initial_purse = excluded.initial_purse,
  remaining_purse = excluded.remaining_purse,
  max_squad_size = excluded.max_squad_size,
  player_count = excluded.player_count,
  captain_name = excluded.captain_name,
  captain_player_id = excluded.captain_player_id,
  owner_name = excluded.owner_name,
  owner_email = excluded.owner_email,
  tournament_id = excluded.tournament_id,
  updated_at = excluded.updated_at;

INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t1_01', NULL, 'kapl-3-womens', 'w_a1', 'Rajashree Doshi', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9049987413', NULL, 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t1_02', NULL, 'kapl-3-womens', 'w_a1', 'Rashmi Vidyasagar', 'all_rounder', 'Right-hand bat', 'None / Occasional',
  NULL, '9420322967', NULL, 100, 1350, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t1_03', NULL, 'kapl-3-womens', 'w_a1', 'Monica Limaye', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '7720031570', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/857b7a9c-c476-4170-91d5-f3e30e24025d/photo', 100, 1100, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t1_04', NULL, 'kapl-3-womens', 'w_a1', 'Ketaki Dixit', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9356783345', NULL, 100, 1080, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t1_05', NULL, 'kapl-3-womens', 'w_a1', 'Riya Patwardhan', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '8999363292', NULL, 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t1_06', NULL, 'kapl-3-womens', 'w_a1', 'Sara Harari', 'all_rounder', 'Right-hand bat', 'None / Occasional',
  NULL, '8530507909', NULL, 100, 400, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t1_07', NULL, 'kapl-3-womens', 'w_a1', 'Aaradhya Pande', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9823310361', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/94486469-2efa-4231-bf98-343d2889ad3f/photo', 100, 380, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t1_08', NULL, 'kapl-3-womens', 'w_a1', 'Renuka Bhave', 'all_rounder', 'Right-hand bat', 'None / Occasional',
  NULL, '9881044456', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/31ee32f0-d3e4-4353-b0a8-ccb16955731a/photo', 100, 250, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t1_09', NULL, 'kapl-3-womens', 'w_a1', 'Adv. Sonam Gaware', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9158177737', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/2e0e0cae-2cca-4bce-a6ba-b226da419045/photo', 100, 220, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;

-- kapl-3-womens: w_b1 (Team 2 | Owner: ANEESH | Captain: Medha Sangvikar | 8 players | Spent: 6580 | Left: 420)
INSERT INTO teams (
  id, name, "group", primary_color, logo, players, initial_purse, remaining_purse,
  max_squad_size, player_count, captain_name, captain_player_id, captain_user_id,
  owner_name, owner_email, owner_user_id, tournament_id, created_at, updated_at
) VALUES (
  'w_b1', 'Team 2', 'B', '0 84% 60%', NULL, '[{"id":"p_w_t2_01","name":"Medha Sangvikar","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1000,"auctionStatus":"sold"},{"id":"p_w_t2_02","name":"Mamta Kaushik","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1860,"auctionStatus":"sold"},{"id":"p_w_t2_03","name":"Khipra Bakore","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":1560,"auctionStatus":"sold"},{"id":"p_w_t2_04","name":"Rucha Shiralkar","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":850,"auctionStatus":"sold"},{"id":"p_w_t2_05","name":"Rashi Bhave","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/56f1b07c-cecb-42c1-8706-f3fcc21b9736/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"None / Occasional","basePrice":100,"soldPrice":480,"auctionStatus":"sold"},{"id":"p_w_t2_06","name":"Sharvari Shiralkar","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":450,"auctionStatus":"sold"},{"id":"p_w_t2_07","name":"Dr Madhavi Bankar","photo":null,"role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"Right-arm medium","basePrice":100,"soldPrice":230,"auctionStatus":"sold"},{"id":"p_w_t2_08","name":"Deepa Bhagat","photo":"https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/648e8d56-270c-4561-a459-42c9c7f7beda/photo","role":"all_rounder","battingStyle":"Right-hand bat","bowlingStyle":"None / Occasional","basePrice":100,"soldPrice":150,"auctionStatus":"sold"}]', 7000, 420,
  10, 8, 'Medha Sangvikar', 'p_w_t2_01', NULL,
  'ANEESH', NULL, NULL, 'kapl-3-womens', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  name = excluded.name,
  "group" = excluded."group",
  primary_color = excluded.primary_color,
  players = excluded.players,
  initial_purse = excluded.initial_purse,
  remaining_purse = excluded.remaining_purse,
  max_squad_size = excluded.max_squad_size,
  player_count = excluded.player_count,
  captain_name = excluded.captain_name,
  captain_player_id = excluded.captain_player_id,
  owner_name = excluded.owner_name,
  owner_email = excluded.owner_email,
  tournament_id = excluded.tournament_id,
  updated_at = excluded.updated_at;

INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t2_01', NULL, 'kapl-3-womens', 'w_b1', 'Medha Sangvikar', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '7020367345', NULL, 100, 1000, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t2_02', NULL, 'kapl-3-womens', 'w_b1', 'Mamta Kaushik', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, NULL, NULL, 100, 1860, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t2_03', NULL, 'kapl-3-womens', 'w_b1', 'Khipra Bakore', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9850798056', NULL, 100, 1560, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t2_04', NULL, 'kapl-3-womens', 'w_b1', 'Rucha Shiralkar', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9552105150', NULL, 100, 850, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t2_05', NULL, 'kapl-3-womens', 'w_b1', 'Rashi Bhave', 'all_rounder', 'Right-hand bat', 'None / Occasional',
  NULL, '7558468500', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/56f1b07c-cecb-42c1-8706-f3fcc21b9736/photo', 100, 480, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t2_06', NULL, 'kapl-3-womens', 'w_b1', 'Sharvari Shiralkar', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9552105150', NULL, 100, 450, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t2_07', NULL, 'kapl-3-womens', 'w_b1', 'Dr Madhavi Bankar', 'all_rounder', 'Right-hand bat', 'Right-arm medium',
  NULL, '9822555383', NULL, 100, 230, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
INSERT INTO players (
  id, user_id, tournament_id, team_id, name, role, batting_style, bowling_style,
  jersey_number, mobile_number, photo_url, base_price, sold_price, auction_status, created_at, updated_at
) VALUES (
  'p_w_t2_08', NULL, 'kapl-3-womens', 'w_b1', 'Deepa Bhagat', 'all_rounder', 'Right-hand bat', 'None / Occasional',
  NULL, '8380093697', 'https://player-registration-portal-production.rohitdoshicolg.workers.dev/api/players/648e8d56-270c-4561-a459-42c9c7f7beda/photo', 100, 150, 'sold', '2026-12-15T09:00:00.000Z', '2026-12-15T09:00:00.000Z'
) ON CONFLICT(id) DO UPDATE SET
  tournament_id = excluded.tournament_id,
  team_id = excluded.team_id,
  name = excluded.name,
  role = excluded.role,
  batting_style = excluded.batting_style,
  bowling_style = excluded.bowling_style,
  jersey_number = excluded.jersey_number,
  mobile_number = excluded.mobile_number,
  photo_url = excluded.photo_url,
  sold_price = excluded.sold_price,
  auction_status = 'sold',
  updated_at = excluded.updated_at;
