-- KAPL 3.0 Cloudflare D1 Initial Schema & Base Seed (0 Players)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT,
  user_metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

CREATE TABLE IF NOT EXISTS user_roles (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  email TEXT,
  role TEXT NOT NULL,
  title TEXT,
  team_id TEXT,
  team_name TEXT,
  assigned_by TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_email ON user_roles(email);

CREATE TABLE IF NOT EXISTS tournaments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  edition TEXT NOT NULL DEFAULT '3.0',
  status TEXT NOT NULL DEFAULT 'upcoming',
  rules TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  "group" TEXT NOT NULL,
  primary_color TEXT NOT NULL,
  logo TEXT,
  players TEXT NOT NULL DEFAULT '[]',
  initial_purse INTEGER NOT NULL DEFAULT 10000,
  remaining_purse INTEGER NOT NULL DEFAULT 10000,
  max_squad_size INTEGER NOT NULL DEFAULT 10,
  player_count INTEGER NOT NULL DEFAULT 0,
  captain_name TEXT,
  captain_player_id TEXT,
  captain_user_id TEXT,
  owner_name TEXT,
  owner_email TEXT,
  owner_user_id TEXT,
  tournament_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_teams_tournament_id ON teams(tournament_id);

CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  tournament_id TEXT,
  team_id TEXT,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'all_rounder',
  batting_style TEXT,
  bowling_style TEXT,
  jersey_number INTEGER,
  mobile_number TEXT,
  photo_url TEXT,
  base_price REAL NOT NULL DEFAULT 100,
  sold_price REAL,
  auction_status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_players_tournament_id ON players(tournament_id);
CREATE INDEX IF NOT EXISTS idx_players_user_id ON players(user_id);
CREATE INDEX IF NOT EXISTS idx_players_team_id ON players(team_id);

CREATE TABLE IF NOT EXISTS match_state (
  id TEXT PRIMARY KEY,
  tournament_id TEXT,
  current_match TEXT,
  last_action TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS secondary_match_state (
  id TEXT PRIMARY KEY,
  current_match TEXT,
  last_action TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS match_history (
  id TEXT PRIMARY KEY,
  tournament_id TEXT,
  "group" TEXT NOT NULL,
  team1_id TEXT NOT NULL,
  team2_id TEXT NOT NULL,
  innings1 TEXT,
  innings2 TEXT,
  current_innings INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'completed',
  winner TEXT,
  match_type TEXT NOT NULL DEFAULT 'group',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_match_history_tournament_id ON match_history(tournament_id);

CREATE TABLE IF NOT EXISTS tournament_state (
  id TEXT PRIMARY KEY,
  qualified_a1 TEXT,
  qualified_a2 TEXT,
  qualified_b1 TEXT,
  qualified_b2 TEXT,
  sf1_winner TEXT,
  sf2_winner TEXT,
  final_winner TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  user_id TEXT,
  details TEXT NOT NULL DEFAULT '{}',
  user_agent TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS backups (
  id TEXT PRIMARY KEY,
  backup_name TEXT NOT NULL,
  backup_type TEXT NOT NULL,
  backup_size INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT NOT NULL,
  completed_at TEXT
);

CREATE TABLE IF NOT EXISTS player_sales (
  id TEXT PRIMARY KEY,
  player_id TEXT,
  team_id TEXT,
  sold_price REAL,
  tournament_id TEXT,
  created_at TEXT NOT NULL
);

-- Base Tournaments
INSERT OR IGNORE INTO tournaments (id, name, category, edition, status, rules, created_at, updated_at) VALUES
  ('kapl-3-mens', 'KAPL 3.0 Men''s Tournament', 'mens', '3.0', 'upcoming', '{"max_overs":7,"max_overs_per_bowler":2,"max_wickets":10,"negative_runs_enabled":true}', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z'),
  ('kapl-3-womens', 'KAPL 3.0 Women''s Tournament', 'womens', '3.0', 'upcoming', '{"max_overs":7,"max_overs_per_bowler":2,"max_wickets":10,"negative_runs_enabled":true}', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z');

-- Base Franchises (0 Players Initially)
INSERT OR IGNORE INTO teams (id, name, "group", primary_color, logo, players, initial_purse, remaining_purse, max_squad_size, player_count, owner_name, owner_email, tournament_id, created_at, updated_at) VALUES
  ('a1', 'Kapil''s Warriors', 'A', '0 84% 60%', NULL, '[]', 10000, 10000, 10, 0, 'Rohit Doshi', 'rohitdoshicolg@gmail.com', 'kapl-3-mens', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z'),
  ('a2', 'Kapil Falcons', 'A', '174 72% 40%', NULL, '[]', 10000, 10000, 10, 0, NULL, NULL, 'kapl-3-mens', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z'),
  ('a3', 'Insta Paltans', 'A', '267 84% 51%', NULL, '[]', 10000, 10000, 10, 0, NULL, NULL, 'kapl-3-mens', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z'),
  ('a4', 'Kapil''s Devils', 'A', '222 47% 31%', NULL, '[]', 10000, 10000, 10, 0, NULL, NULL, 'kapl-3-mens', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z'),
  ('b1', 'Goodness Royals', 'B', '43 96% 56%', NULL, '[]', 10000, 10000, 10, 0, NULL, NULL, 'kapl-3-mens', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z'),
  ('b2', 'Kapil Ke Singham', 'B', '199 89% 48%', NULL, '[]', 10000, 10000, 10, 0, NULL, NULL, 'kapl-3-mens', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z'),
  ('b3', 'Super Strikers', 'B', '280 68% 51%', NULL, '[]', 10000, 10000, 10, 0, NULL, NULL, 'kapl-3-mens', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z'),
  ('b4', 'Kapil Avengers', 'B', '25 95% 53%', NULL, '[]', 10000, 10000, 10, 0, NULL, NULL, 'kapl-3-mens', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z'),
  ('w_a1', 'Kapil Queens', 'A', '326 78% 60%', NULL, '[]', 10000, 10000, 10, 0, NULL, NULL, 'kapl-3-womens', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z'),
  ('w_a2', 'Falconettes', 'A', '174 72% 40%', NULL, '[]', 10000, 10000, 10, 0, NULL, NULL, 'kapl-3-womens', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z'),
  ('w_b1', 'Royal Challengers Women', 'B', '0 84% 60%', NULL, '[]', 10000, 10000, 10, 0, NULL, NULL, 'kapl-3-womens', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z'),
  ('w_b2', 'Super Strikers Women', 'B', '280 68% 51%', NULL, '[]', 10000, 10000, 10, 0, NULL, NULL, 'kapl-3-womens', '2026-12-13T00:00:00.000Z', '2026-12-13T00:00:00.000Z');

-- Initial Empty Match States & Bracket States
INSERT OR IGNORE INTO match_state (id, tournament_id, current_match, last_action, updated_at) VALUES
  ('current', 'kapl-3-mens', NULL, NULL, '2026-12-13T00:00:00.000Z'),
  ('womens', 'kapl-3-womens', NULL, NULL, '2026-12-13T00:00:00.000Z');

INSERT OR IGNORE INTO secondary_match_state (id, current_match, last_action, updated_at) VALUES
  ('current', NULL, NULL, '2026-12-13T00:00:00.000Z');

INSERT OR IGNORE INTO tournament_state (id, qualified_a1, qualified_a2, qualified_b1, qualified_b2, sf1_winner, sf2_winner, final_winner, updated_at) VALUES
  ('kapl-3-mens', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-13T00:00:00.000Z'),
  ('kapl-3-womens', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-13T00:00:00.000Z'),
  ('current', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-13T00:00:00.000Z');

-- Pre-linked Governance Roles (attached by email on signup/signin)
INSERT OR IGNORE INTO user_roles (id, user_id, email, role, title, assigned_by, created_at) VALUES
  ('role-main-admin', NULL, 'rohit.doshi2007@gmail.com', 'admin', 'Main Admin', 'System Seed', '2026-12-13T00:00:00.000Z'),
  ('role-warriors-owner', NULL, 'rohitdoshicolg@gmail.com', 'owner', 'Team Owner', 'System Seed', '2026-12-13T00:00:00.000Z');
