// Match configuration constants
export const MATCH_CONSTANTS = {
  MAX_OVERS: 8,
  MAX_WICKETS: 7,
  PLAYING_PLAYERS: 8,
  MIN_PLAYING_PLAYERS: 2,
  MAX_OVERS_PER_BOWLER: 2,
  // Super Over constants
  SUPER_OVER_OVERS: 1,
  SUPER_OVER_WICKETS: 2,
} as const;

export function getMaxWicketsForPlayingCount(playingCount?: number | null): number {
  if (playingCount && playingCount >= MATCH_CONSTANTS.MIN_PLAYING_PLAYERS && playingCount <= MATCH_CONSTANTS.PLAYING_PLAYERS) {
    return Math.min(MATCH_CONSTANTS.MAX_WICKETS, playingCount - 1);
  }
  return MATCH_CONSTANTS.MAX_WICKETS;
}
