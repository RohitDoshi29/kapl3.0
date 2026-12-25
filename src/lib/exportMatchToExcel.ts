import * as XLSX from 'xlsx';
import { Match, Team, Innings, Ball, MATCH_TYPE_LABELS } from '@/lib/cricketTypes';
import { getMaxWicketsForPlayingCount } from '@/lib/matchConstants';

export const MATCH_EXCEL_ARCHIVE_KEY = 'kapl_match_excel_exports';

export interface StoredMatchExcelRecord {
  matchId: string;
  tournamentId: string;
  fileName: string;
  exportedAt: string;
  team1Name: string;
  team2Name: string;
  score1: string;
  score2: string;
  winnerName: string;
  resultText: string;
  potmName?: string;
  sizeBytes: number;
  base64Data?: string;
}

export interface ExportMatchExcelOptions {
  download?: boolean;
  saveArchive?: boolean;
  tournamentName?: string;
}

export interface ExportMatchExcelResult {
  fileName: string;
  exportedAt: string;
  resultText: string;
  downloaded: boolean;
  archived: boolean;
}

interface InningsBreakdown {
  batterRuns: number;
  wides: number;
  noBalls: number;
  byes: number;
  legByes: number;
  totalExtras: number;
  carryoverRuns: number;
  adjustment: number;
}

interface BowlerDetail {
  maidens: number;
  dotBalls: number;
  fours: number;
  sixes: number;
}

interface FieldingDetail {
  catches: number;
  runOuts: number;
  stumpings: number;
}

function sanitizeFilePart(name: string): string {
  return (name || 'Team')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'Team';
}

function formatDateForFile(isoDate?: string): string {
  const d = isoDate ? new Date(isoDate) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toISOString().split('T')[0];
  return d.toISOString().split('T')[0];
}

function formatDisplayTimestamp(isoDate?: string): string {
  const d = isoDate ? new Date(isoDate) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toLocaleString();
  return d.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function resolveInningsTeams(match: Match, team1: Team, team2: Team) {
  const inn1BattingTeam = match.innings1?.battingTeamId === team2.id ? team2 : team1;
  const inn1BowlingTeam = inn1BattingTeam.id === team1.id ? team2 : team1;
  const inn2BattingTeam = match.innings2?.battingTeamId === team1.id
    ? team1
    : match.innings2?.battingTeamId === team2.id
    ? team2
    : inn1BowlingTeam;
  const inn2BowlingTeam = inn2BattingTeam.id === team1.id ? team2 : team1;

  return { inn1BattingTeam, inn1BowlingTeam, inn2BattingTeam, inn2BowlingTeam };
}

function resolvePlayerName(playerId: string | undefined, ...teams: (Team | undefined)[]): string {
  if (!playerId) return 'Unknown';
  for (const team of teams) {
    const found = (team?.players || []).find((p) => p.id === playerId);
    if (found) return found.name;
  }
  return 'Unknown';
}

function getCricketOverDisplay(overNumber: number, legalBallsInOver: number): string {
  const completedOvers = Math.max(0, overNumber - 1);
  if (legalBallsInOver >= 6) {
    return `${completedOvers + 1}.0`;
  }
  return `${completedOvers}.${legalBallsInOver}`;
}

function getBallBatRuns(ball: Ball): number {
  if (typeof ball.runsOffBat === 'number') return ball.runsOffBat;
  if (ball.isWide) return 0;
  if (ball.isNoBall) {
    return ball.extraType === 'bye' ? 0 : Math.max(0, ball.runs - 1);
  }
  if (ball.extraType === 'bye' || ball.extraType === 'leg_bye') return 0;
  return ball.runs;
}

function computeInningsBreakdown(innings: Innings): InningsBreakdown {
  let batterRuns = 0;
  let wides = 0;
  let noBalls = 0;
  let byes = 0;
  let legByes = 0;

  for (const over of innings.overs || []) {
    for (const ball of over.balls || []) {
      const batRuns = getBallBatRuns(ball);
      if (!ball.isWide) {
        batterRuns += batRuns;
      }

      if (ball.isWide) {
        wides += ball.runs;
      } else if (ball.isNoBall) {
        noBalls += 1;
        if (ball.extraType === 'bye') {
          byes += Math.max(0, ball.runs - 1);
        } else if (ball.extraType === 'leg_bye') {
          legByes += Math.max(0, ball.runs - 1);
        }
      } else if (ball.extraType === 'bye') {
        byes += ball.runs;
      } else if (ball.extraType === 'leg_bye') {
        legByes += ball.runs;
      }
    }
  }

  const totalExtras = wides + noBalls + byes + legByes;
  const carryoverRuns = innings.carryoverRuns || 0;
  const adjustment = innings.runs - (batterRuns + totalExtras + carryoverRuns);

  return { batterRuns, wides, noBalls, byes, legByes, totalExtras, carryoverRuns, adjustment };
}

function computeBowlerDetails(innings: Innings): Record<string, BowlerDetail> {
  const details: Record<string, BowlerDetail> = {};
  const ensure = (id: string) => {
    if (!details[id]) {
      details[id] = { maidens: 0, dotBalls: 0, fours: 0, sixes: 0 };
    }
    return details[id];
  };

  for (const over of innings.overs || []) {
    const overBowlerId = over.bowlerId;
    let legalBallsInOver = 0;
    let overRuns = 0;

    for (const ball of over.balls || []) {
      const bowlerId = ball.bowlerId || overBowlerId;
      if (!bowlerId) continue;
      const entry = ensure(bowlerId);
      const isLegal = !ball.isWide && !ball.isNoBall;
      const batRuns = getBallBatRuns(ball);

      if (isLegal) {
        legalBallsInOver += 1;
        if (ball.runs === 0 && !ball.isWicket) {
          entry.dotBalls += 1;
        }
      }
      if (batRuns === 4 && !ball.isWide) entry.fours += 1;
      if (batRuns === 6 && !ball.isWide) entry.sixes += 1;
      overRuns += ball.runs;
    }

    if (overBowlerId && legalBallsInOver >= 6 && overRuns === 0) {
      ensure(overBowlerId).maidens += 1;
    }
  }

  return details;
}

function computeFieldingDetails(innings: Innings | null): Record<string, FieldingDetail> {
  const details: Record<string, FieldingDetail> = {};
  if (!innings) return details;

  const ensure = (id: string) => {
    if (!details[id]) {
      details[id] = { catches: 0, runOuts: 0, stumpings: 0 };
    }
    return details[id];
  };

  for (const over of innings.overs || []) {
    for (const ball of over.balls || []) {
      const wd = ball.wicketDetails;
      if (!ball.isWicket || !wd?.fielderId) continue;
      const entry = ensure(wd.fielderId);
      if (wd.type === 'caught') entry.catches += 1;
      else if (wd.type === 'run_out') entry.runOuts += 1;
      else if (wd.type === 'stumped') entry.stumpings += 1;
    }
  }

  return details;
}

function formatResultText(
  match: Match,
  team1: Team,
  team2: Team,
  inn1BattingTeam: Team,
  inn2BattingTeam: Team
): string {
  const winnerTeam = match.winner
    ? (match.winner === team1.id ? team1 : match.winner === team2.id ? team2 : null)
    : null;

  if (match.superOver?.completed) {
    const so1 = match.superOver.innings1?.runs || 0;
    const so2 = match.superOver.innings2?.runs || 0;
    if (winnerTeam) {
      return `${winnerTeam.name} won via Super Over (${so1} vs ${so2})`;
    }
    return `Match Tied (Super Over tied ${so1}-${so2})`;
  }

  if (!winnerTeam) return 'Match Tied';

  if (match.innings1 && match.innings2) {
    if (winnerTeam.id === inn1BattingTeam.id) {
      const margin = match.innings1.runs - match.innings2.runs;
      if (margin > 0) {
        return `${winnerTeam.name} won by ${margin} run${margin === 1 ? '' : 's'}`;
      }
    }
    if (winnerTeam.id === inn2BattingTeam.id) {
      const maxWkts = getMaxWicketsForPlayingCount(match.playingPlayers?.[inn2BattingTeam.id]?.length);
      const wktsLeft = Math.max(0, maxWkts - match.innings2.wickets);
      return `${winnerTeam.name} won by ${wktsLeft} wicket${wktsLeft === 1 ? '' : 's'}`;
    }
  }

  return `${winnerTeam.name} won`;
}

function getBallLabel(ball: Ball): string {
  if (ball.isWicket) {
    const runsCompleted = ball.wicketDetails?.runsCompleted || 0;
    return runsCompleted > 0 ? `W+${runsCompleted}` : 'W';
  }
  if (ball.isWide) {
    return ball.runs > 1 ? `Wd+${ball.runs - 1}` : 'Wd';
  }
  if (ball.isNoBall) {
    const extra = Math.max(0, ball.runs - 1);
    return extra > 0 ? `Nb+${extra}` : 'Nb';
  }
  if (ball.extraType === 'bye') return `B${ball.runs}`;
  if (ball.extraType === 'leg_bye') return `LB${ball.runs}`;
  return ball.runs.toString();
}

function getBallTypeAndCommentary(
  ball: Ball,
  batsmanName: string,
  bowlerName: string
): { ballType: string; commentary: string } {
  if (ball.isWicket) {
    const desc = ball.wicketDetails?.description || 'out';
    const runsText = ball.wicketDetails?.runsCompleted
      ? ` (${ball.wicketDetails.runsCompleted} run completed)`
      : '';
    return {
      ballType: 'WICKET',
      commentary: `${batsmanName} ${desc}${runsText}`,
    };
  }
  if (ball.isWide) {
    return {
      ballType: 'Wide',
      commentary: ball.runs > 1
        ? `Wide ball + ${ball.runs - 1} extra run(s) by ${bowlerName}`
        : `Wide ball by ${bowlerName}`,
    };
  }
  if (ball.isNoBall) {
    const batRuns = getBallBatRuns(ball);
    const extraText = ball.extraType === 'bye'
      ? ` + ${Math.max(0, ball.runs - 1)} bye(s)`
      : batRuns > 0
      ? ` + ${batRuns} run(s) off bat`
      : '';
    return {
      ballType: 'No Ball',
      commentary: `No ball by ${bowlerName}${extraText} (Free Hit next ball)`,
    };
  }
  if (ball.extraType === 'bye') {
    return { ballType: 'Bye', commentary: `${ball.runs} bye run(s)` };
  }
  if (ball.extraType === 'leg_bye') {
    return { ballType: 'Leg Bye', commentary: `${ball.runs} leg-bye run(s)` };
  }
  if (ball.runs === 6) {
    return { ballType: 'SIX', commentary: `SIX by ${batsmanName} off ${bowlerName}!` };
  }
  if (ball.runs === 4) {
    return { ballType: 'FOUR', commentary: `FOUR by ${batsmanName} off ${bowlerName}!` };
  }
  if (ball.runs < 0) {
    return { ballType: 'Penalty', commentary: `Penalty ${ball.runs} run(s)` };
  }
  if (ball.runs === 0) {
    return { ballType: 'Dot', commentary: `Dot ball by ${bowlerName} to ${batsmanName}` };
  }
  return {
    ballType: 'Runs',
    commentary: `${ball.runs} run${ball.runs === 1 ? '' : 's'} by ${batsmanName}`,
  };
}

function formatSquadNames(match: Match, team: Team, inningsForParticipation?: Innings | null): string {
  const selectedIds = match.playingPlayers?.[team.id];
  if (selectedIds && selectedIds.length > 0) {
    return selectedIds
      .map((id) => resolvePlayerName(id, team))
      .filter((name) => name !== 'Unknown')
      .join(', ');
  }

  const activeIds = new Set<string>();
  if (inningsForParticipation) {
    inningsForParticipation.battingOrder.forEach((id) => activeIds.add(id));
    Object.keys(inningsForParticipation.batterStats || {}).forEach((id) => activeIds.add(id));
  }
  if (activeIds.size > 0) {
    return Array.from(activeIds).map((id) => resolvePlayerName(id, team)).join(', ');
  }
  return (team.players || []).map((p) => p.name).join(', ') || '-';
}

function appendInningsBallRows(
  rows: (string | number)[][],
  innings: Innings | null,
  battingTeam: Team,
  bowlingTeam: Team,
  label: string
) {
  if (!innings) return;

  rows.push([`${label} - ${battingTeam.name} BATTING`]);
  rows.push([
    'Over',
    'Ball',
    'Delivery #',
    'Bowler',
    'Batsman',
    'Score',
    'Bat Runs',
    'Extras',
    'Type',
    'Free Hit',
    'Wicket / Dismissal',
    'Score After',
    'Commentary',
  ]);

  let runningScore = 0;
  let runningWickets = 0;
  let deliveryCount = 0;

  for (const over of innings.overs || []) {
    const overBowlerId = over.bowlerId;
    let legalBallsInOver = 0;

    for (const ball of over.balls || []) {
      deliveryCount += 1;
      if (!ball.isWide && !ball.isNoBall) {
        legalBallsInOver += 1;
      }

      const bowlerId = ball.bowlerId || overBowlerId;
      const bowlerName = resolvePlayerName(bowlerId, bowlingTeam);
      const batsmanName = resolvePlayerName(ball.batsmanId, battingTeam);

      runningScore += ball.runs;
      if (ball.isWicket) runningWickets += 1;

      const batRuns = getBallBatRuns(ball);
      const extraRuns = ball.runs - (ball.isWide ? 0 : batRuns);
      const { ballType, commentary } = getBallTypeAndCommentary(ball, batsmanName, bowlerName);
      const dismissalText = ball.isWicket
        ? (ball.wicketDetails?.description || 'OUT')
        : '';

      rows.push([
        over.number,
        getCricketOverDisplay(over.number, legalBallsInOver),
        deliveryCount,
        bowlerName,
        batsmanName,
        getBallLabel(ball),
        ball.isWide ? 0 : batRuns,
        extraRuns,
        ballType,
        ball.isFreeHit ? 'YES' : '',
        dismissalText,
        `${runningScore}/${runningWickets}`,
        commentary,
      ]);
    }

    const overRuns = (over.balls || []).reduce((sum, b) => sum + b.runs, 0);
    const overWickets = (over.balls || []).filter((b) => b.isWicket).length;
    const overBowlerName = resolvePlayerName(overBowlerId, bowlingTeam);
    rows.push([
      over.number,
      '',
      '',
      overBowlerName,
      `--- End of Over ${over.number} ---`,
      overRuns,
      '',
      '',
      'Over Summary',
      '',
      overWickets > 0 ? `${overWickets} wicket(s)` : '0 wickets',
      `${runningScore}/${runningWickets}`,
      `${overRuns} runs, ${overWickets} wicket(s)`,
    ]);
  }

  rows.push(['']);
  rows.push([
    'INNINGS TOTAL',
    `${innings.currentOver}.${innings.currentBall} ov`,
    deliveryCount,
    '',
    '',
    innings.runs,
    '',
    '',
    '',
    '',
    `${innings.wickets} wicket(s)`,
    `${innings.runs}/${innings.wickets}`,
    '',
  ]);
  rows.push(['']);
  rows.push(['']);
}

function buildMatchWorkbook(
  match: Match,
  team1: Team,
  team2: Team,
  options?: ExportMatchExcelOptions
): { workbook: XLSX.WorkBook; fileName: string; resultText: string } {
  const workbook = XLSX.utils.book_new();
  const { inn1BattingTeam, inn1BowlingTeam, inn2BattingTeam, inn2BowlingTeam } = resolveInningsTeams(match, team1, team2);
  const resultText = formatResultText(match, team1, team2, inn1BattingTeam, inn2BattingTeam);

  const tournamentLabel = options?.tournamentName || (
    match.tournamentId === 'kapl-3-womens'
      ? "KAPL 3.0 Women's Tournament"
      : "KAPL 3.0 Men's Tournament"
  );
  const timestamp = match.completedAt || match.createdAt || new Date().toISOString();
  const winnerTeam = match.winner ? (match.winner === team1.id ? team1 : match.winner === team2.id ? team2 : null) : null;
  const potmTeam = match.playerOfTheMatchTeamId
    ? (match.playerOfTheMatchTeamId === team1.id ? team1 : match.playerOfTheMatchTeamId === team2.id ? team2 : null)
    : null;

  const inn1OversDecimal = match.innings1 ? match.innings1.currentOver + match.innings1.currentBall / 6 : 0;
  const inn2OversDecimal = match.innings2 ? match.innings2.currentOver + match.innings2.currentBall / 6 : 0;
  const inn1RR = inn1OversDecimal > 0 && match.innings1 ? (match.innings1.runs / inn1OversDecimal).toFixed(2) : '0.00';
  const inn2RR = inn2OversDecimal > 0 && match.innings2 ? (match.innings2.runs / inn2OversDecimal).toFixed(2) : '0.00';

  const inn1Breakdown = match.innings1 ? computeInningsBreakdown(match.innings1) : null;
  const inn2Breakdown = match.innings2 ? computeInningsBreakdown(match.innings2) : null;

  // 1. Summary Sheet
  const summaryData: (string | number)[][] = [
    ['KAPL 3.0 — OFFICIAL MATCH SCORECARD'],
    [''],
    ['Match Details'],
    ['Match ID', match.id],
    ['Tournament', tournamentLabel],
    ['Group', match.group],
    ['Stage', MATCH_TYPE_LABELS[match.matchType] || match.matchType.toUpperCase()],
    ['Completed At', formatDisplayTimestamp(timestamp)],
    ['Teams', `${team1.name} vs ${team2.name}`],
    ['Winner', winnerTeam ? winnerTeam.name : 'Tie'],
    ['Result', resultText],
    [''],
    ['Score Summary', 'Team', 'Score', 'Overs', 'Run Rate', 'Extras'],
    [
      '1st Innings',
      inn1BattingTeam.name,
      `${match.innings1?.runs || 0}/${match.innings1?.wickets || 0}`,
      `${match.innings1?.currentOver || 0}.${match.innings1?.currentBall || 0}`,
      inn1RR,
      inn1Breakdown?.totalExtras ?? 0,
    ],
    [
      '2nd Innings',
      inn2BattingTeam.name,
      `${match.innings2?.runs || 0}/${match.innings2?.wickets || 0}`,
      `${match.innings2?.currentOver || 0}.${match.innings2?.currentBall || 0}`,
      inn2RR,
      inn2Breakdown?.totalExtras ?? 0,
    ],
  ];

  if (match.superOver) {
    const so1BatTeam = match.superOver.innings1
      ? match.superOver.innings1.battingTeamId === team2.id
        ? team2
        : team1
      : team1;
    const so2BatTeam = match.superOver.innings2
      ? match.superOver.innings2.battingTeamId === team1.id
        ? team1
        : team2
      : so1BatTeam.id === team1.id
      ? team2
      : team1;
    summaryData.push([
      'Super Over (Inn 1)',
      so1BatTeam.name,
      `${match.superOver.innings1?.runs || 0}/${match.superOver.innings1?.wickets || 0}`,
      `${match.superOver.innings1?.currentOver || 0}.${match.superOver.innings1?.currentBall || 0}`,
      '-',
      '-',
    ]);
    summaryData.push([
      'Super Over (Inn 2)',
      so2BatTeam.name,
      `${match.superOver.innings2?.runs || 0}/${match.superOver.innings2?.wickets || 0}`,
      `${match.superOver.innings2?.currentOver || 0}.${match.superOver.innings2?.currentBall || 0}`,
      '-',
      '-',
    ]);
  }

  summaryData.push(['']);
  summaryData.push(['Match Honors & Awards']);
  summaryData.push([
    'Player of the Match',
    match.playerOfTheMatchName || 'Not Recorded',
    potmTeam?.name || '',
    match.playerOfTheMatchReason || '',
  ]);
  if (match.awards && match.awards.length > 0) {
    for (const award of match.awards) {
      const awardTeam = award.playerTeamId === team1.id ? team1 : award.playerTeamId === team2.id ? team2 : null;
      summaryData.push([award.title, award.playerName, awardTeam?.name || '', award.detail || '']);
    }
  }

  summaryData.push(['']);
  summaryData.push(['Playing Squads']);
  summaryData.push([`${team1.name} Playing Squad`, formatSquadNames(match, team1, inn1BattingTeam.id === team1.id ? match.innings1 : match.innings2)]);
  summaryData.push([`${team2.name} Playing Squad`, formatSquadNames(match, team2, inn1BattingTeam.id === team2.id ? match.innings1 : match.innings2)]);

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  summarySheet['!cols'] = [{ wch: 24 }, { wch: 26 }, { wch: 16 }, { wch: 14 }, { wch: 12 }, { wch: 12 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

  // 2. Batting & Bowling Sheets per Innings
  if (match.innings1) {
    createBattingSheet(workbook, match, match.innings1, inn1BattingTeam, inn1BowlingTeam, '1st Inn Batting');
    createBowlingSheet(workbook, match.innings1, inn1BowlingTeam, '1st Inn Bowling');
  }
  if (match.innings2) {
    createBattingSheet(workbook, match, match.innings2, inn2BattingTeam, inn2BowlingTeam, '2nd Inn Batting');
    createBowlingSheet(workbook, match.innings2, inn2BowlingTeam, '2nd Inn Bowling');
  }

  // 3. Detailed Over-by-Over / Ball-by-Ball Sheet
  createDetailedOverSheet(workbook, match, inn1BattingTeam, inn1BowlingTeam, inn2BattingTeam, inn2BowlingTeam);

  // 4. Player Performance Summary Sheet
  createPlayerSummarySheet(workbook, match, team1, team2, inn1BattingTeam);

  // 5. Super Over Sheet (if played)
  if (match.superOver) {
    createSuperOverSheet(workbook, match, team1, team2);
  }

  const fileName = `KAPL_${sanitizeFilePart(team1.name)}_vs_${sanitizeFilePart(team2.name)}_${formatDateForFile(timestamp)}_${sanitizeFilePart(match.id.slice(-4))}.xlsx`;
  return { workbook, fileName, resultText };
}

function createBattingSheet(
  workbook: XLSX.WorkBook,
  match: Match,
  innings: Innings,
  battingTeam: Team,
  bowlingTeam: Team,
  sheetName: string
) {
  const data: (string | number)[][] = [];
  const breakdown = computeInningsBreakdown(innings);
  const oversDecimal = innings.currentOver + innings.currentBall / 6;
  const runRate = oversDecimal > 0 ? (innings.runs / oversDecimal).toFixed(2) : '0.00';

  data.push([`BATTING SCORECARD - ${battingTeam.name}`]);
  data.push(['']);
  data.push(['Batsman', 'Dismissal / Status', 'Runs', 'Balls', '4s', '6s', 'Strike Rate']);

  let totalBatRuns = 0;
  let totalBalls = 0;
  let totalFours = 0;
  let totalSixes = 0;

  const battedIds = new Set<string>();
  const orderedIds = Array.from(new Set([...(innings.battingOrder || []), ...Object.keys(innings.batterStats || {})]));

  for (const playerId of orderedIds) {
    const stats = innings.batterStats[playerId];
    if (!stats) continue;
    battedIds.add(playerId);
    const playerName = resolvePlayerName(playerId, battingTeam);
    const sr = stats.ballsFaced > 0 ? ((stats.runs / stats.ballsFaced) * 100).toFixed(1) : '0.0';
    const statusText = stats.isOut
      ? (stats.dismissalDescription || stats.dismissalType || 'OUT')
      : 'Not Out';

    data.push([
      playerName,
      statusText,
      stats.runs,
      stats.ballsFaced,
      stats.fours,
      stats.sixes,
      sr,
    ]);

    totalBatRuns += stats.runs;
    totalBalls += stats.ballsFaced;
    totalFours += stats.fours;
    totalSixes += stats.sixes;
  }

  // Did Not Bat list from selected playing squad
  const squadIds = match.playingPlayers?.[battingTeam.id] || [];
  const didNotBatNames = squadIds
    .filter((id) => !battedIds.has(id))
    .map((id) => resolvePlayerName(id, battingTeam))
    .filter((name) => name !== 'Unknown');

  data.push(['']);
  data.push(['Batting Subtotal', '', totalBatRuns, totalBalls, totalFours, totalSixes, '']);
  data.push([
    'Extras',
    `Wd: ${breakdown.wides}, Nb: ${breakdown.noBalls}, B: ${breakdown.byes}, LB: ${breakdown.legByes}`,
    breakdown.totalExtras,
    '',
    '',
    '',
    '',
  ]);
  if (breakdown.carryoverRuns > 0) {
    data.push([
      'Carryover Lead (Match 1)',
      "Women's 2-match series starting lead",
      breakdown.carryoverRuns,
      '',
      '',
      '',
      '',
    ]);
  }
  if (breakdown.adjustment !== 0) {
    data.push(['Score Adjustment / Other', '', breakdown.adjustment, '', '', '', '']);
  }
  data.push([
    'TOTAL SCORE',
    `${innings.wickets} wicket(s) • ${innings.currentOver}.${innings.currentBall} overs`,
    innings.runs,
    '',
    '',
    '',
    `RR: ${runRate}`,
  ]);

  if (didNotBatNames.length > 0) {
    data.push(['']);
    data.push(['Did Not Bat', didNotBatNames.join(', ')]);
  }

  // Fall of Wickets
  const fowRows: (string | number)[][] = [];
  let runningScore = 0;
  let runningWickets = 0;
  for (const over of innings.overs || []) {
    let legalInOver = 0;
    for (const ball of over.balls || []) {
      if (!ball.isWide && !ball.isNoBall) legalInOver += 1;
      runningScore += ball.runs;
      if (ball.isWicket) {
        runningWickets += 1;
        const outId = ball.wicketDetails?.dismissedPlayerId || ball.batsmanId;
        const outName = resolvePlayerName(outId, battingTeam);
        const dismissal = ball.wicketDetails?.description || ball.wicketDetails?.type || 'out';
        fowRows.push([
          runningWickets,
          `${runningScore}/${runningWickets}`,
          getCricketOverDisplay(over.number, legalInOver),
          outName,
          dismissal,
        ]);
      }
    }
  }

  if (fowRows.length > 0) {
    data.push(['']);
    data.push(['FALL OF WICKETS']);
    data.push(['Wkt #', 'Team Score', 'Over', 'Batsman Out', `Dismissal (vs ${bowlingTeam.name})`]);
    fowRows.forEach((r) => data.push(r));
  }

  const sheet = XLSX.utils.aoa_to_sheet(data);
  sheet['!cols'] = [{ wch: 24 }, { wch: 30 }, { wch: 10 }, { wch: 10 }, { wch: 8 }, { wch: 8 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(workbook, sheet, sheetName);
}

function createBowlingSheet(workbook: XLSX.WorkBook, innings: Innings, bowlingTeam: Team, sheetName: string) {
  const data: (string | number)[][] = [];
  const detailsByBowler = computeBowlerDetails(innings);

  data.push([`BOWLING FIGURES - ${bowlingTeam.name}`]);
  data.push(['']);
  data.push(['Bowler', 'Overs', 'Maidens', 'Runs', 'Wickets', 'Wides', 'No Balls', 'Dots', '4s', '6s', 'Economy', 'Avg']);

  for (const [playerId, stats] of Object.entries(innings.bowlerStats || {})) {
    const bowlerName = resolvePlayerName(playerId, bowlingTeam);
    const totalOvers = stats.overs + stats.balls / 6;
    const economy = totalOvers > 0 ? (stats.runs / totalOvers).toFixed(2) : '0.00';
    const avg = stats.wickets > 0 ? (stats.runs / stats.wickets).toFixed(2) : '-';
    const extraDetail = detailsByBowler[playerId] || { maidens: 0, dotBalls: 0, fours: 0, sixes: 0 };

    data.push([
      bowlerName,
      `${stats.overs}.${stats.balls}`,
      extraDetail.maidens,
      stats.runs,
      stats.wickets,
      stats.wides || 0,
      stats.noBalls || 0,
      extraDetail.dotBalls,
      extraDetail.fours,
      extraDetail.sixes,
      economy,
      avg,
    ]);
  }

  const sheet = XLSX.utils.aoa_to_sheet(data);
  sheet['!cols'] = [
    { wch: 24 }, { wch: 8 }, { wch: 9 }, { wch: 8 }, { wch: 9 },
    { wch: 8 }, { wch: 10 }, { wch: 7 }, { wch: 6 }, { wch: 6 }, { wch: 10 }, { wch: 8 },
  ];
  XLSX.utils.book_append_sheet(workbook, sheet, sheetName);
}

function createDetailedOverSheet(
  workbook: XLSX.WorkBook,
  match: Match,
  inn1BattingTeam: Team,
  inn1BowlingTeam: Team,
  inn2BattingTeam: Team,
  inn2BowlingTeam: Team
) {
  const data: (string | number)[][] = [];
  appendInningsBallRows(data, match.innings1, inn1BattingTeam, inn1BowlingTeam, '1ST INNINGS');
  appendInningsBallRows(data, match.innings2, inn2BattingTeam, inn2BowlingTeam, '2ND INNINGS');

  const sheet = XLSX.utils.aoa_to_sheet(data);
  sheet['!cols'] = [
    { wch: 7 }, { wch: 8 }, { wch: 10 }, { wch: 20 }, { wch: 22 }, { wch: 9 },
    { wch: 9 }, { wch: 8 }, { wch: 11 }, { wch: 9 }, { wch: 24 }, { wch: 12 }, { wch: 36 },
  ];
  XLSX.utils.book_append_sheet(workbook, sheet, 'Ball by Ball');
}

function createPlayerSummarySheet(
  workbook: XLSX.WorkBook,
  match: Match,
  team1: Team,
  team2: Team,
  inn1BattingTeam: Team
) {
  const data: (string | number)[][] = [];

  data.push(['PLAYER PERFORMANCE SUMMARY']);
  data.push(['']);

  const processTeam = (team: Team, battingInnings: Innings | null, bowlingInnings: Innings | null) => {
    const bowlerExtras = bowlingInnings ? computeBowlerDetails(bowlingInnings) : {};
    const fieldingMap = computeFieldingDetails(bowlingInnings);

    data.push([team.name.toUpperCase()]);
    data.push([
      'Player',
      'Bat Runs',
      'Bat Balls',
      '4s',
      '6s',
      'Bat SR',
      'Batting Status',
      'Bowl Overs',
      'Maidens',
      'Bowl Runs',
      'Wickets',
      'Wides',
      'No Balls',
      'Economy',
      'Catches',
      'Run Outs',
      'Stumpings',
      'Match Contribution',
    ]);

    const playingSet = new Set<string>(match.playingPlayers?.[team.id] || []);
    const candidateIds = new Set<string>([
      ...Array.from(playingSet),
      ...Object.keys(battingInnings?.batterStats || {}),
      ...Object.keys(bowlingInnings?.bowlerStats || {}),
      ...Object.keys(fieldingMap),
    ]);

    const orderedIds = Array.from(candidateIds);
    for (const playerId of orderedIds) {
      const batStats = battingInnings?.batterStats[playerId];
      const bowlStats = bowlingInnings?.bowlerStats[playerId];
      const fieldStats = fieldingMap[playerId];
      const isPlaying = playingSet.has(playerId);

      if (!isPlaying && !batStats && !bowlStats && !fieldStats) continue;

      const playerName = resolvePlayerName(playerId, team);
      const batRuns = batStats ? batStats.runs : '-';
      const batBalls = batStats ? batStats.ballsFaced : '-';
      const fours = batStats ? batStats.fours : '-';
      const sixes = batStats ? batStats.sixes : '-';
      const batSR = batStats && batStats.ballsFaced > 0
        ? ((batStats.runs / batStats.ballsFaced) * 100).toFixed(1)
        : '-';
      const batStatus = batStats
        ? (batStats.isOut ? (batStats.dismissalDescription || 'OUT') : 'Not Out')
        : 'Did Not Bat';

      const bowlOvers = bowlStats ? `${bowlStats.overs}.${bowlStats.balls}` : '-';
      const maidens = bowlStats ? (bowlerExtras[playerId]?.maidens || 0) : '-';
      const bowlRuns = bowlStats ? bowlStats.runs : '-';
      const wickets = bowlStats ? bowlStats.wickets : '-';
      const wides = bowlStats ? (bowlStats.wides || 0) : '-';
      const noBalls = bowlStats ? (bowlStats.noBalls || 0) : '-';
      const totalOvers = bowlStats ? bowlStats.overs + bowlStats.balls / 6 : 0;
      const economy = bowlStats && totalOvers > 0 ? (bowlStats.runs / totalOvers).toFixed(2) : '-';

      const catches = fieldStats?.catches || 0;
      const runOuts = fieldStats?.runOuts || 0;
      const stumpings = fieldStats?.stumpings || 0;

      let contribution = 'Playing Squad';
      if (batStats && bowlStats) contribution = 'All-rounder';
      else if (batStats) contribution = 'Batter';
      else if (bowlStats) contribution = 'Bowler';
      else if (catches + runOuts + stumpings > 0) contribution = 'Fielder';

      data.push([
        playerName,
        batRuns,
        batBalls,
        fours,
        sixes,
        batSR,
        batStatus,
        bowlOvers,
        maidens,
        bowlRuns,
        wickets,
        wides,
        noBalls,
        economy,
        catches,
        runOuts,
        stumpings,
        contribution,
      ]);
    }

    data.push(['']);
  };

  const team1BatInnings = inn1BattingTeam.id === team1.id ? match.innings1 : match.innings2;
  const team1BowlInnings = inn1BattingTeam.id === team1.id ? match.innings2 : match.innings1;
  const team2BatInnings = inn1BattingTeam.id === team2.id ? match.innings1 : match.innings2;
  const team2BowlInnings = inn1BattingTeam.id === team2.id ? match.innings2 : match.innings1;

  processTeam(team1, team1BatInnings, team1BowlInnings);
  processTeam(team2, team2BatInnings, team2BowlInnings);

  const sheet = XLSX.utils.aoa_to_sheet(data);
  sheet['!cols'] = [
    { wch: 22 }, { wch: 9 }, { wch: 9 }, { wch: 6 }, { wch: 6 }, { wch: 9 }, { wch: 24 },
    { wch: 11 }, { wch: 9 }, { wch: 10 }, { wch: 9 }, { wch: 7 }, { wch: 9 }, { wch: 9 },
    { wch: 8 }, { wch: 9 }, { wch: 10 }, { wch: 15 },
  ];
  XLSX.utils.book_append_sheet(workbook, sheet, 'Player Summary');
}

function createSuperOverSheet(workbook: XLSX.WorkBook, match: Match, team1: Team, team2: Team) {
  if (!match.superOver) return;
  const so1 = match.superOver.innings1;
  const so2 = match.superOver.innings2;
  const so1Bat = so1 ? (so1.battingTeamId === team2.id ? team2 : team1) : team1;
  const so1Bowl = so1Bat.id === team1.id ? team2 : team1;
  const so2Bat = so2 ? (so2.battingTeamId === team1.id ? team1 : team2) : so1Bowl;
  const so2Bowl = so2Bat.id === team1.id ? team2 : team1;
  const rows: (string | number)[][] = [['SUPER OVER SCORECARD'], ['']];
  appendInningsBallRows(rows, so1, so1Bat, so1Bowl, 'SUPER OVER — 1ST INNINGS');
  appendInningsBallRows(rows, so2, so2Bat, so2Bowl, 'SUPER OVER — 2ND INNINGS');

  const sheet = XLSX.utils.aoa_to_sheet(rows);
  sheet['!cols'] = [
    { wch: 7 }, { wch: 8 }, { wch: 10 }, { wch: 20 }, { wch: 22 }, { wch: 9 },
    { wch: 9 }, { wch: 8 }, { wch: 11 }, { wch: 9 }, { wch: 24 }, { wch: 12 }, { wch: 36 },
  ];
  XLSX.utils.book_append_sheet(workbook, sheet, 'Super Over');
}

function saveExcelArchiveRecord(record: StoredMatchExcelRecord): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return false;
  try {
    const existing = getStoredMatchExcelRecords().filter((r) => r.matchId !== record.matchId);
    const updated = [record, ...existing].slice(0, 40);
    try {
      localStorage.setItem(MATCH_EXCEL_ARCHIVE_KEY, JSON.stringify(updated));
      return true;
    } catch {
      // Fallback: store without base64 payload if browser quota is constrained
      const lightweight = updated.map((item) =>
        item.matchId === record.matchId ? { ...item, base64Data: undefined } : item
      );
      localStorage.setItem(MATCH_EXCEL_ARCHIVE_KEY, JSON.stringify(lightweight));
      return true;
    }
  } catch {
    return false;
  }
}

export function getStoredMatchExcelRecords(): StoredMatchExcelRecord[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(MATCH_EXCEL_ARCHIVE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function exportMatchToExcel(
  match: Match,
  team1: Team,
  team2: Team,
  options?: ExportMatchExcelOptions
): ExportMatchExcelResult {
  const { workbook, fileName, resultText } = buildMatchWorkbook(match, team1, team2, options);
  const exportedAt = new Date().toISOString();
  const shouldDownload = options?.download !== false;
  const shouldArchive = options?.saveArchive !== false;

  let downloaded = false;
  if (shouldDownload && typeof document !== 'undefined') {
    XLSX.writeFile(workbook, fileName);
    downloaded = true;
  }

  let archived = false;
  if (shouldArchive) {
    let base64Data: string | undefined;
    let sizeBytes = 0;
    try {
      base64Data = XLSX.write(workbook, { type: 'base64', bookType: 'xlsx' }) as string;
      sizeBytes = Math.round((base64Data.length * 3) / 4);
    } catch {
      base64Data = undefined;
    }

    const winnerTeam = match.winner ? (match.winner === team1.id ? team1 : match.winner === team2.id ? team2 : null) : null;
    archived = saveExcelArchiveRecord({
      matchId: match.id,
      tournamentId: match.tournamentId || 'kapl-3-mens',
      fileName,
      exportedAt,
      team1Name: team1.name,
      team2Name: team2.name,
      score1: `${match.innings1?.runs || 0}/${match.innings1?.wickets || 0} (${match.innings1?.currentOver || 0}.${match.innings1?.currentBall || 0})`,
      score2: `${match.innings2?.runs || 0}/${match.innings2?.wickets || 0} (${match.innings2?.currentOver || 0}.${match.innings2?.currentBall || 0})`,
      winnerName: winnerTeam?.name || 'Tie',
      resultText,
      potmName: match.playerOfTheMatchName,
      sizeBytes,
      base64Data,
    });
  }

  return { fileName, exportedAt, resultText, downloaded, archived };
}

export function exportAllMatchesToExcel(
  matches: Match[],
  getTeam: (id: string) => Team | undefined,
  tournamentLabel: string = 'KAPL 3.0'
): { fileName: string; count: number } | null {
  const completed = matches.filter((m) => m.status === 'completed');
  if (completed.length === 0) return null;

  const workbook = XLSX.utils.book_new();
  const overviewRows: (string | number)[][] = [
    [`${tournamentLabel.toUpperCase()} — COMPLETED MATCHES ARCHIVE`],
    ['Generated At', formatDisplayTimestamp()],
    ['Total Completed Matches', completed.length],
    [''],
    [
      'Match #',
      'Match ID',
      'Date',
      'Group',
      'Stage',
      '1st Batting Team',
      '1st Inn Score',
      '1st Inn Overs',
      '2nd Batting Team',
      '2nd Inn Score',
      '2nd Inn Overs',
      'Winner',
      'Result',
      'Super Over',
      'Player of the Match',
      'POTM Reason',
    ],
  ];

  const battingRows: (string | number)[][] = [
    ['ALL COMPLETED MATCHES — BATTING SCORECARDS'],
    [''],
    ['Match', 'Innings', 'Team', 'Batsman', 'Dismissal / Status', 'Runs', 'Balls', '4s', '6s', 'SR'],
  ];

  const bowlingRows: (string | number)[][] = [
    ['ALL COMPLETED MATCHES — BOWLING FIGURES'],
    [''],
    ['Match', 'Innings', 'Team', 'Bowler', 'Overs', 'Maidens', 'Runs', 'Wickets', 'Wides', 'No Balls', 'Economy'],
  ];

  const ballRows: (string | number)[][] = [
    ['ALL COMPLETED MATCHES — BALL BY BALL LOG'],
    [''],
    ['Match', 'Innings', 'Over', 'Ball', 'Bowler', 'Batsman', 'Score', 'Type', 'Wicket / Dismissal', 'Score After', 'Commentary'],
  ];

  completed.forEach((match, idx) => {
    const team1 = getTeam(match.team1Id) || {
      id: match.team1Id,
      name: match.team1Id,
      group: match.group,
      logo: null,
      primaryColor: '0 0% 50%',
      players: [],
      playerCount: 0,
    };
    const team2 = getTeam(match.team2Id) || {
      id: match.team2Id,
      name: match.team2Id,
      group: match.group,
      logo: null,
      primaryColor: '0 0% 50%',
      players: [],
      playerCount: 0,
    };

    const { inn1BattingTeam, inn1BowlingTeam, inn2BattingTeam, inn2BowlingTeam } = resolveInningsTeams(match, team1, team2);
    const resultText = formatResultText(match, team1, team2, inn1BattingTeam, inn2BattingTeam);
    const matchTitle = `${team1.name} vs ${team2.name}`;
    const winnerName = match.winner === team1.id ? team1.name : match.winner === team2.id ? team2.name : 'Tie';
    const superOverSummary = match.superOver
      ? `${match.superOver.innings1?.runs || 0}/${match.superOver.innings1?.wickets || 0} vs ${match.superOver.innings2?.runs || 0}/${match.superOver.innings2?.wickets || 0}`
      : '-';

    overviewRows.push([
      idx + 1,
      match.id,
      formatDisplayTimestamp(match.completedAt || match.createdAt),
      match.group,
      MATCH_TYPE_LABELS[match.matchType] || match.matchType,
      inn1BattingTeam.name,
      `${match.innings1?.runs || 0}/${match.innings1?.wickets || 0}`,
      `${match.innings1?.currentOver || 0}.${match.innings1?.currentBall || 0}`,
      inn2BattingTeam.name,
      `${match.innings2?.runs || 0}/${match.innings2?.wickets || 0}`,
      `${match.innings2?.currentOver || 0}.${match.innings2?.currentBall || 0}`,
      winnerName,
      resultText,
      superOverSummary,
      match.playerOfTheMatchName || '-',
      match.playerOfTheMatchReason || '-',
    ]);

    const addInningsDetails = (innings: Innings | null, innNum: number, batTeam: Team, bowlTeam: Team) => {
      if (!innings) return;
      const innLabel = innNum === 1 ? '1st Inn' : '2nd Inn';
      const orderedBatters = Array.from(new Set([...(innings.battingOrder || []), ...Object.keys(innings.batterStats || {})]));

      for (const pid of orderedBatters) {
        const st = innings.batterStats[pid];
        if (!st) continue;
        const sr = st.ballsFaced > 0 ? ((st.runs / st.ballsFaced) * 100).toFixed(1) : '0.0';
        battingRows.push([
          matchTitle,
          innLabel,
          batTeam.name,
          resolvePlayerName(pid, batTeam),
          st.isOut ? (st.dismissalDescription || st.dismissalType || 'OUT') : 'Not Out',
          st.runs,
          st.ballsFaced,
          st.fours,
          st.sixes,
          sr,
        ]);
      }

      const bowlerDetails = computeBowlerDetails(innings);
      for (const [pid, bw] of Object.entries(innings.bowlerStats || {})) {
        const totOv = bw.overs + bw.balls / 6;
        const econ = totOv > 0 ? (bw.runs / totOv).toFixed(2) : '0.00';
        bowlingRows.push([
          matchTitle,
          innLabel,
          bowlTeam.name,
          resolvePlayerName(pid, bowlTeam),
          `${bw.overs}.${bw.balls}`,
          bowlerDetails[pid]?.maidens || 0,
          bw.runs,
          bw.wickets,
          bw.wides || 0,
          bw.noBalls || 0,
          econ,
        ]);
      }

      let runScore = 0;
      let runWkts = 0;
      for (const over of innings.overs || []) {
        let legalInOver = 0;
        for (const ball of over.balls || []) {
          if (!ball.isWide && !ball.isNoBall) legalInOver += 1;
          runScore += ball.runs;
          if (ball.isWicket) runWkts += 1;
          const bowlerName = resolvePlayerName(ball.bowlerId || over.bowlerId, bowlTeam);
          const batsmanName = resolvePlayerName(ball.batsmanId, batTeam);
          const { ballType, commentary } = getBallTypeAndCommentary(ball, batsmanName, bowlerName);
          ballRows.push([
            matchTitle,
            innLabel,
            over.number,
            getCricketOverDisplay(over.number, legalInOver),
            bowlerName,
            batsmanName,
            getBallLabel(ball),
            ballType,
            ball.isWicket ? (ball.wicketDetails?.description || 'OUT') : '',
            `${runScore}/${runWkts}`,
            commentary,
          ]);
        }
      }
    };

    addInningsDetails(match.innings1, 1, inn1BattingTeam, inn1BowlingTeam);
    addInningsDetails(match.innings2, 2, inn2BattingTeam, inn2BowlingTeam);
  });

  const overviewSheet = XLSX.utils.aoa_to_sheet(overviewRows);
  overviewSheet['!cols'] = [
    { wch: 8 }, { wch: 16 }, { wch: 20 }, { wch: 8 }, { wch: 14 }, { wch: 20 }, { wch: 12 }, { wch: 11 },
    { wch: 20 }, { wch: 12 }, { wch: 11 }, { wch: 18 }, { wch: 30 }, { wch: 18 }, { wch: 20 }, { wch: 32 },
  ];
  XLSX.utils.book_append_sheet(workbook, overviewSheet, 'Matches Overview');

  const battingSheet = XLSX.utils.aoa_to_sheet(battingRows);
  battingSheet['!cols'] = [
    { wch: 28 }, { wch: 9 }, { wch: 18 }, { wch: 22 }, { wch: 26 }, { wch: 8 }, { wch: 8 }, { wch: 6 }, { wch: 6 }, { wch: 9 },
  ];
  XLSX.utils.book_append_sheet(workbook, battingSheet, 'All Batting');

  const bowlingSheet = XLSX.utils.aoa_to_sheet(bowlingRows);
  bowlingSheet['!cols'] = [
    { wch: 28 }, { wch: 9 }, { wch: 18 }, { wch: 22 }, { wch: 8 }, { wch: 9 }, { wch: 8 }, { wch: 9 }, { wch: 8 }, { wch: 10 }, { wch: 10 },
  ];
  XLSX.utils.book_append_sheet(workbook, bowlingSheet, 'All Bowling');

  const ballSheet = XLSX.utils.aoa_to_sheet(ballRows);
  ballSheet['!cols'] = [
    { wch: 28 }, { wch: 9 }, { wch: 7 }, { wch: 8 }, { wch: 20 }, { wch: 20 }, { wch: 9 }, { wch: 11 }, { wch: 24 }, { wch: 11 }, { wch: 36 },
  ];
  XLSX.utils.book_append_sheet(workbook, ballSheet, 'All Ball by Ball');

  const fileName = `${sanitizeFilePart(tournamentLabel)}_All_Matches_${formatDateForFile()}.xlsx`;
  if (typeof document !== 'undefined') {
    XLSX.writeFile(workbook, fileName);
  }
  return { fileName, count: completed.length };
}
