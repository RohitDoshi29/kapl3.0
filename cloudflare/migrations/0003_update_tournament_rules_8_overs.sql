-- Update tournament rules in Cloudflare D1 to match KAPL 3.0 8-over / max-8-player (7 wickets) format
-- Preserves any existing fixtures JSON array already saved in tournaments.rules

UPDATE tournaments
SET
  rules = json_set(
    CASE WHEN json_valid(rules) THEN rules ELSE '{}' END,
    '$.max_overs', 8,
    '$.max_overs_per_bowler', 2,
    '$.max_wickets', 7
  ),
  updated_at = '2026-12-15T10:00:00.000Z'
WHERE id IN ('kapl-3-mens', 'kapl-3-womens');
