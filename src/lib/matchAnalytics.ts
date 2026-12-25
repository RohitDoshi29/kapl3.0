import {
  Ball,
  DEFAULT_TEAMS,
  DEFAULT_WOMENS_TEAMS,
  Innings,
  Match,
  MatchCarryover,
  Player,
  Team,
} from '@/lib/cricketTypes';
import { MATCH_CONSTANTS, getMaxWicketsForPlayingCount } from '@/lib/matchConstants';

export interface InningsExtras {
  total: number;
  wides: number;
  noBalls: number;
  byes: number;
  legByes: number;
}

export interface FallOfWicketEntry {
  wicketNumber: number;
  score: number;
  overLabel: string;
  playerName: string;
  dismissalText: string;
}

export interface PartnershipSummary {
  runs: number;
  balls: number;
  strikerName: string;
  strikerRuns: number;
  strikerBalls: number;
  nonStrikerName: string;
  nonStrikerRuns: number;
  nonStrikerBalls: number;
}

export interface LastWicketSummary {
  playerName: string;
  runs: number;
  balls: number;
  score: number;
  overLabel: string;
  dismissalText: string;
}

export interface OverSummaryRow {
  overNumber: number;
  bowlerName: string;
  runs: number;
  wickets: number;
  scoreAfter: number;
  wicketsAfter: number;
  balls: Ball[];
  isComplete: boolean;
}

export interface ManhattanPoint {
  overLabel: string;
  over: number;
  inn1Runs: number | null;
  inn2Runs: number | null;
  inn1Wickets: number;
  inn2Wickets: number;
}

export interface WormPoint {
  overLabel: string;
  over: number;
  inn1Total: number | null;
  inn2Total: number | null;
  inn1Wicket: boolean;
  inn2Wicket: boolean;
}

export interface BreakdownComparisonRow {
  label: string;
  inn1: number;
  inn2: number;
}

export interface MatchChartsData {
  manhattan: ManhattanPoint[];
  worm: WormPoint[];
  breakdown: BreakdownComparisonRow[];
  inn1TeamLabel: string;
  inn2TeamLabel: string;
}

export interface TopBatterSummary {
  playerId: string;
  name: string;
  teamName: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isOut: boolean;
}

export interface TopBowlerSummary {
  playerId: string;
  name: string;
  teamName: string;
  oversLabel: string;
  runs: number;
  wickets: number;
  economy: string;
}

export function resolveMatchTeam(
  getTeam: (id: string) => Team | undefined,
  teamId: string
): Team | undefined {
  return (
    getTeam(teamId) ||
    DEFAULT_TEAMS.find((t) => t.id === teamId) ||
    DEFAULT_WOMENS_TEAMS.find((t) => t.id === teamId)
  );
}

export function resolveInningsTeams(
  innings: Innings,
  team1: Team,
  team2: Team
): { battingTeam: Team; bowlingTeam: Team } {
  const battingTeam = innings.battingTeamId === team2.id ? team2 : team1;
  const bowlingTeam = battingTeam.id === team1.id ? team2 : team1;
  return { battingTeam, bowlingTeam };
}

export function getPlayerName(team: Team | undefined, playerId?: string): string {
  if (!playerId) return 'Player';
  const found = (team?.players || []).find((p) => p.id === playerId);
  return found?.name || 'Player';
}

export function getShortTeamLabel(team: Team | undefined, fallback = 'TBD'): string {
  if (!team) return fallback;
  return team.shortName || team.name;
}

export function formatDismissal(type?: string, description?: string): string {
  if (description && description.trim()) return description.trim();
  if (!type) return 'out';
  return type.replace(/_/g, ' ');
}

export function computeInningsExtras(innings: Innings): InningsExtras {
  let wides = 0;
  let noBalls = 0;
  let byes = 0;
  let legByes = 0;

  (innings.overs || []).forEach((over) => {
    (over.balls || []).forEach((ball) => {
      if (ball.isWide) {
        wides += ball.extraRuns ?? Math.max(1, ball.runs - (ball.runsOffBat || 0));
      } else if (ball.isNoBall) {
        noBalls += ball.extraRuns ?? Math.max(1, ball.runs - (ball.runsOffBat || 0));
      } else if (ball.extraType === 'bye') {
        byes += ball.extraRuns ?? ball.runs;
      } else if (ball.extraType === 'leg_bye') {
        legByes += ball.extraRuns ?? ball.runs;
      }
    });
  });

  return {
    total: wides + noBalls + byes + legByes,
    wides,
    noBalls,
    byes,
    legByes,
  };
}

export function computeFallOfWickets(
  innings: Innings,
  battingTeam: Team
): FallOfWicketEntry[] {
  const entries: FallOfWicketEntry[] = [];
  let runningScore = 0;
  let wicketNumber = 0;

  (innings.overs || []).forEach((over) => {
    let legalInOver = 0;
    (over.balls || []).forEach((ball) => {
      runningScore += ball.runs;
      const isLegal = !ball.isWide && !ball.isNoBall;
      if (isLegal) legalInOver += 1;

      if (ball.isWicket) {
        wicketNumber += 1;
        const dismissedId = ball.wicketDetails?.dismissedPlayerId || ball.batsmanId;
        const overLabel = `${over.number - 1}.${legalInOver}`;
        entries.push({
          wicketNumber,
          score: runningScore,
          overLabel,
          playerName: getPlayerName(battingTeam, dismissedId),
          dismissalText: formatDismissal(
            ball.wicketDetails?.type,
            ball.wicketDetails?.description
          ),
        });
      }
    });
  });

  return entries;
}

export function computeCurrentPartnership(
  innings: Innings,
  battingTeam: Team
): PartnershipSummary {
  let runs = 0;
  let balls = 0;
  const perBatter: Record<string, { runs: number; balls: number }> = {};

  (innings.overs || []).forEach((over) => {
    (over.balls || []).forEach((ball) => {
      if (ball.isWicket) {
        runs = 0;
        balls = 0;
        Object.keys(perBatter).forEach((k) => delete perBatter[k]);
        return;
      }

      runs += ball.runs;
      if (!ball.isWide) {
        balls += 1;
      }

      if (ball.batsmanId) {
        if (!perBatter[ball.batsmanId]) {
          perBatter[ball.batsmanId] = { runs: 0, balls: 0 };
        }
        if (!ball.isWide) {
          perBatter[ball.batsmanId].balls += 1;
        }
        const batRuns =
          ball.runsOffBat ??
          (ball.isWide
            ? 0
            : ball.isNoBall
            ? Math.max(0, ball.runs - 1)
            : ball.extraType === 'bye' || ball.extraType === 'leg_bye'
            ? 0
            : ball.runs);
        perBatter[ball.batsmanId].runs += batRuns;
      }
    });
  });

  const strikerId = innings.currentBatsmanId || '';
  const nonStrikerId = innings.nonStrikerBatsmanId || '';

  return {
    runs,
    balls,
    strikerName: strikerId ? getPlayerName(battingTeam, strikerId) : 'Batter',
    strikerRuns: perBatter[strikerId]?.runs || 0,
    strikerBalls: perBatter[strikerId]?.balls || 0,
    nonStrikerName: nonStrikerId ? getPlayerName(battingTeam, nonStrikerId) : 'Partner',
    nonStrikerRuns: perBatter[nonStrikerId]?.runs || 0,
    nonStrikerBalls: perBatter[nonStrikerId]?.balls || 0,
  };
}

export function computeLastWicket(
  innings: Innings,
  battingTeam: Team
): LastWicketSummary | null {
  let runningScore = 0;
  let last: LastWicketSummary | null = null;

  (innings.overs || []).forEach((over) => {
    let legalInOver = 0;
    (over.balls || []).forEach((ball) => {
      runningScore += ball.runs;
      if (!ball.isWide && !ball.isNoBall) legalInOver += 1;

      if (ball.isWicket) {
        const dismissedId = ball.wicketDetails?.dismissedPlayerId || ball.batsmanId;
        const stat = dismissedId ? innings.batterStats[dismissedId] : undefined;
        last = {
          playerName: getPlayerName(battingTeam, dismissedId),
          runs: stat?.runs ?? 0,
          balls: stat?.ballsFaced ?? 0,
          score: runningScore,
          overLabel: `${over.number - 1}.${legalInOver}`,
          dismissalText: formatDismissal(
            ball.wicketDetails?.type,
            ball.wicketDetails?.description
          ),
        };
      }
    });
  });

  return last;
}

export function computeDidNotBat(
  match: Match,
  innings: Innings,
  battingTeam: Team
): Player[] {
  const battedSet = new Set(innings.battingOrder || []);
  const playingIds = match.playingPlayers?.[innings.battingTeamId];

  if (playingIds && playingIds.length > 0) {
    return playingIds
      .filter((id) => !battedSet.has(id))
      .map((id) => {
        const found = (battingTeam.players || []).find((p) => p.id === id);
        return found || { id, name: 'Player', photo: null };
      });
  }

  return (battingTeam.players || []).filter((p) => !battedSet.has(p.id));
}

export function computeBowlerMaidens(innings: Innings): Record<string, number> {
  const maidens: Record<string, number> = {};

  (innings.overs || []).forEach((over) => {
    const legalCount = (over.balls || []).filter((b) => !b.isWide && !b.isNoBall).length;
    if (legalCount < 6) return;
    const totalRuns = (over.balls || []).reduce((sum, b) => sum + b.runs, 0);
    const bowlerId = over.bowlerId || over.balls.find((b) => b.bowlerId)?.bowlerId;
    if (totalRuns === 0 && bowlerId) {
      maidens[bowlerId] = (maidens[bowlerId] || 0) + 1;
    }
  });

  return maidens;
}

export function getScoredRuns(innings: Innings): number {
  return Math.max(0, innings.runs - (innings.carryoverRuns || 0));
}

export function detectWomensSeriesCarryover(
  matchHistory: Match[],
  teamAId: string,
  teamBId: string,
  tournamentId?: string
): { seriesLeg: 1 | 2; sourceMatch: Match | null; suggestedCarryover: MatchCarryover | null } {
  if (tournamentId !== 'kapl-3-womens' || !teamAId || !teamBId || teamAId === teamBId) {
    return { seriesLeg: 1, sourceMatch: null, suggestedCarryover: null };
  }

  const completedBetween = (matchHistory || []).filter(
    (m) =>
      m.status === 'completed' &&
      (m.tournamentId || 'kapl-3-mens') === 'kapl-3-womens' &&
      ((m.team1Id === teamAId && m.team2Id === teamBId) ||
        (m.team1Id === teamBId && m.team2Id === teamAId))
  );

  if (completedBetween.length === 0) {
    return { seriesLeg: 1, sourceMatch: null, suggestedCarryover: null };
  }

  const leg1 = completedBetween[completedBetween.length - 1];
  const inn1 = leg1.innings1;
  const inn2 = leg1.innings2;
  if (!inn1 || !inn2) {
    return { seriesLeg: 2, sourceMatch: leg1, suggestedCarryover: null };
  }

  const diff = Math.abs(inn1.runs - inn2.runs);
  if (diff === 0) {
    return {
      seriesLeg: 2,
      sourceMatch: leg1,
      suggestedCarryover: { teamId: teamAId, runs: 0, sourceMatchId: leg1.id, seriesLeg: 2 },
    };
  }

  const leadingTeamId = inn1.runs > inn2.runs ? inn1.battingTeamId : inn2.battingTeamId;
  return {
    seriesLeg: 2,
    sourceMatch: leg1,
    suggestedCarryover: {
      teamId: leadingTeamId,
      runs: diff,
      sourceMatchId: leg1.id,
      seriesLeg: 2,
    },
  };
}

export function computeOverSummaries(
  innings: Innings,
  bowlingTeam: Team
): OverSummaryRow[] {
  let scoreAfter = innings.carryoverRuns || 0;
  let wicketsAfter = 0;

  return (innings.overs || []).map((over) => {
    const balls = over.balls || [];
    const runs = balls.reduce((sum, b) => sum + b.runs, 0);
    const wickets = balls.filter((b) => b.isWicket).length;
    const legalCount = balls.filter((b) => !b.isWide && !b.isNoBall).length;
    scoreAfter += runs;
    wicketsAfter += wickets;

    const bowlerId = over.bowlerId || balls.find((b) => b.bowlerId)?.bowlerId;

    return {
      overNumber: over.number,
      bowlerName: bowlerId ? getPlayerName(bowlingTeam, bowlerId) : 'Bowler',
      runs,
      wickets,
      scoreAfter,
      wicketsAfter,
      balls,
      isComplete: legalCount >= 6,
    };
  });
}

function computeInningsBoundaryTotals(innings: Innings | null): {
  fours: number;
  sixes: number;
  dots: number;
  extras: number;
  boundaryRuns: number;
} {
  if (!innings) {
    return { fours: 0, sixes: 0, dots: 0, extras: 0, boundaryRuns: 0 };
  }

  let fours = 0;
  let sixes = 0;
  let dots = 0;
  (innings.overs || []).forEach((over) => {
    (over.balls || []).forEach((ball) => {
      if (!ball.isExtra && ball.runs === 4) fours += 1;
      else if (!ball.isExtra && ball.runs === 6) sixes += 1;
      else if (!ball.isWide && !ball.isNoBall && ball.runs === 0 && !ball.isWicket) dots += 1;
    });
  });

  return {
    fours,
    sixes,
    dots,
    extras: computeInningsExtras(innings).total,
    boundaryRuns: fours * 4 + sixes * 6,
  };
}

export function computeMatchChartsData(
  match: Match,
  team1: Team,
  team2: Team
): MatchChartsData {
  const inn1 = match.innings1;
  const inn2 = match.innings2;

  const inn1Label = inn1
    ? getShortTeamLabel(resolveInningsTeams(inn1, team1, team2).battingTeam, 'Inn 1')
    : getShortTeamLabel(team1, 'Inn 1');
  const inn2Label = inn2
    ? getShortTeamLabel(resolveInningsTeams(inn2, team1, team2).battingTeam, 'Inn 2')
    : getShortTeamLabel(team2, 'Inn 2');

  const maxOverInData = Math.max(
    inn1?.overs?.length || 0,
    inn2?.overs?.length || 0,
    1
  );
  const totalOvers = Math.min(Math.max(maxOverInData, 1), Math.max(MATCH_CONSTANTS.MAX_OVERS, maxOverInData));

  const inn1Carry = inn1?.carryoverRuns || 0;
  const inn2Carry = inn2?.carryoverRuns || 0;

  const manhattan: ManhattanPoint[] = [];
  const worm: WormPoint[] = [
    {
      overLabel: '0',
      over: 0,
      inn1Total: inn1 ? inn1Carry : null,
      inn2Total: inn2 ? inn2Carry : null,
      inn1Wicket: false,
      inn2Wicket: false,
    },
  ];

  let inn1Cum = inn1Carry;
  let inn2Cum = inn2Carry;

  for (let ov = 1; ov <= totalOvers; ov += 1) {
    const o1 = inn1?.overs?.find((o) => o.number === ov);
    const o2 = inn2?.overs?.find((o) => o.number === ov);

    const hasO1 = Boolean(o1 && o1.balls.length > 0);
    const hasO2 = Boolean(o2 && o2.balls.length > 0);

    const o1Runs = hasO1 ? o1!.balls.reduce((s, b) => s + b.runs, 0) : null;
    const o2Runs = hasO2 ? o2!.balls.reduce((s, b) => s + b.runs, 0) : null;
    const o1Wkts = hasO1 ? o1!.balls.filter((b) => b.isWicket).length : 0;
    const o2Wkts = hasO2 ? o2!.balls.filter((b) => b.isWicket).length : 0;

    if (o1Runs !== null) inn1Cum += o1Runs;
    if (o2Runs !== null) inn2Cum += o2Runs;

    manhattan.push({
      overLabel: `Ov ${ov}`,
      over: ov,
      inn1Runs: o1Runs,
      inn2Runs: o2Runs,
      inn1Wickets: o1Wkts,
      inn2Wickets: o2Wkts,
    });

    worm.push({
      overLabel: String(ov),
      over: ov,
      inn1Total: hasO1 ? inn1Cum : null,
      inn2Total: hasO2 ? inn2Cum : null,
      inn1Wicket: o1Wkts > 0,
      inn2Wicket: o2Wkts > 0,
    });
  }

  const b1 = computeInningsBoundaryTotals(inn1);
  const b2 = computeInningsBoundaryTotals(inn2);

  return {
    manhattan,
    worm,
    inn1TeamLabel: inn1Label,
    inn2TeamLabel: inn2Label,
    breakdown: [
      { label: 'Fours (4s)', inn1: b1.fours, inn2: b2.fours },
      { label: 'Sixes (6s)', inn1: b1.sixes, inn2: b2.sixes },
      { label: 'Boundary Runs', inn1: b1.boundaryRuns, inn2: b2.boundaryRuns },
      { label: 'Dot Balls', inn1: b1.dots, inn2: b2.dots },
      { label: 'Extras', inn1: b1.extras, inn2: b2.extras },
    ],
  };
}

export function computeResultText(
  match: Match,
  team1: Team,
  team2: Team
): string {
  const inn1 = match.innings1;
  const inn2 = match.innings2;

  const isWomens = match.tournamentId === 'kapl-3-womens';
  const isWomensLeg2 = isWomens && (match.seriesLeg === 2 || match.matchType === 'final' || Boolean(match.carryover));
  const isWomensLeg1 = isWomens && !isWomensLeg2;

  if (match.status === 'completed') {
    const winner = match.winner === team1.id ? team1 : match.winner === team2.id ? team2 : null;
    if (!winner) {
      return isWomensLeg1 ? 'Match 1 Tied (0 carryover into Match 2)' : 'Match Tied';
    }

    if (match.superOver?.completed) {
      return isWomensLeg2
        ? `${winner.name} won Women's Series via Super Over`
        : `${winner.name} won via Super Over`;
    }

    if (isWomensLeg1 && inn1 && inn2) {
      const lead = Math.abs(inn1.runs - inn2.runs);
      if (lead === 0) return 'Match 1 Tied (0 carryover into Match 2)';
      return `${winner.name} leads by ${lead} run${lead === 1 ? '' : 's'} (carries into Match 2)`;
    }

    if (isWomensLeg2) {
      return `${winner.name} won Match 2 & Women's Series`;
    }

    if (inn1 && inn2) {
      const inn1BatTeam = resolveInningsTeams(inn1, team1, team2).battingTeam;
      if (winner.id === inn1BatTeam.id) {
        const margin = Math.max(0, inn1.runs - inn2.runs);
        return margin > 0 ? `${winner.name} won by ${margin} run${margin === 1 ? '' : 's'}` : `${winner.name} won`;
      }
      const maxWkts = getMaxWicketsForPlayingCount(match.playingPlayers?.[winner.id]?.length);
      const wktsLeft = Math.max(1, maxWkts - inn2.wickets);
      const totalBalls = MATCH_CONSTANTS.MAX_OVERS * 6;
      const usedBalls = inn2.currentOver * 6 + inn2.currentBall;
      const ballsLeft = Math.max(0, totalBalls - usedBalls);
      return ballsLeft > 0
        ? `${winner.name} won by ${wktsLeft} wkt${wktsLeft === 1 ? '' : 's'} (${ballsLeft}b left)`
        : `${winner.name} won by ${wktsLeft} wkt${wktsLeft === 1 ? '' : 's'}`;
    }

    return `${winner.name} won`;
  }

  if (match.status === 'super_over') {
    return 'Super Over in progress';
  }

  if (match.currentInnings === 2 && inn1 && inn2) {
    const target = inn1.runs + 1;
    const needed = target - inn2.runs;
    const totalBalls = MATCH_CONSTANTS.MAX_OVERS * 6;
    const bowled = inn2.currentOver * 6 + inn2.currentBall;
    const left = Math.max(0, totalBalls - bowled);
    if (needed <= 0) return 'Target reached';
    return `Need ${needed} run${needed === 1 ? '' : 's'} in ${left} ball${left === 1 ? '' : 's'}`;
  }

  if (inn1) {
    const { battingTeam } = resolveInningsTeams(inn1, team1, team2);
    const totalBalls = inn1.currentOver * 6 + inn1.currentBall;
    const scoredRuns = getScoredRuns(inn1);
    const crr = totalBalls > 0 ? ((scoredRuns / totalBalls) * 6).toFixed(2) : '0.00';
    const carryNote = inn1.carryoverRuns ? ` (incl. +${inn1.carryoverRuns} lead)` : '';
    return `${getShortTeamLabel(battingTeam)} batting${carryNote} • CRR ${crr}`;
  }

  return 'Match in progress';
}

export function computeTopPerformers(
  match: Match,
  team1: Team,
  team2: Team
): { batters: TopBatterSummary[]; bowlers: TopBowlerSummary[] } {
  const batters: TopBatterSummary[] = [];
  const bowlers: TopBowlerSummary[] = [];

  [match.innings1, match.innings2].forEach((innings) => {
    if (!innings) return;
    const { battingTeam, bowlingTeam } = resolveInningsTeams(innings, team1, team2);

    Object.entries(innings.batterStats || {}).forEach(([playerId, stat]) => {
      if (!stat || (stat.runs === 0 && stat.ballsFaced === 0)) return;
      batters.push({
        playerId,
        name: getPlayerName(battingTeam, playerId),
        teamName: getShortTeamLabel(battingTeam),
        runs: stat.runs,
        balls: stat.ballsFaced,
        fours: stat.fours,
        sixes: stat.sixes,
        isOut: stat.isOut,
      });
    });

    Object.entries(innings.bowlerStats || {}).forEach(([playerId, stat]) => {
      if (!stat) return;
      const totalBalls = stat.overs * 6 + stat.balls;
      if (totalBalls === 0 && stat.wickets === 0) return;
      const econ = totalBalls > 0 ? ((stat.runs / totalBalls) * 6).toFixed(2) : '0.00';
      bowlers.push({
        playerId,
        name: getPlayerName(bowlingTeam, playerId),
        teamName: getShortTeamLabel(bowlingTeam),
        oversLabel: `${stat.overs}.${stat.balls}`,
        runs: stat.runs,
        wickets: stat.wickets,
        economy: econ,
      });
    });
  });

  batters.sort((a, b) => b.runs - a.runs || a.balls - b.balls);
  bowlers.sort((a, b) => b.wickets - a.wickets || a.runs - b.runs);

  return {
    batters: batters.slice(0, 3),
    bowlers: bowlers.slice(0, 3),
  };
}
