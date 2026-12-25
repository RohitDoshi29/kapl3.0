import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ball, Innings, Match, MATCH_TYPE_LABELS, Team } from '@/lib/cricketTypes';
import { MATCH_CONSTANTS } from '@/lib/matchConstants';
import {
  computeBowlerMaidens,
  computeCurrentPartnership,
  computeDidNotBat,
  computeFallOfWickets,
  computeInningsExtras,
  computeLastWicket,
  computeOverSummaries,
  computeResultText,
  computeTopPerformers,
  formatDismissal,
  getScoredRuns,
  getShortTeamLabel,
  resolveInningsTeams,
} from '@/lib/matchAnalytics';
import { exportMatchToExcel } from '@/lib/exportMatchToExcel';
import { TeamBadge } from './TeamBadge';
import { BallTicker } from './BallTicker';
import { MatchPredictionWidget } from './MatchPredictionWidget';
import { LiveMatchPulseCard } from './LiveMatchPulseCard';
import { LiveCommentaryFeed } from './LiveCommentaryFeed';
import { MatchSquadsTab } from './MatchSquadsTab';
const MatchGraphsTab = lazy(() =>
  import('./MatchGraphsTab').then((m) => ({ default: m.MatchGraphsTab }))
);
import { PlayerOfMatchBanner } from './LiveMatchInfo';
import { WhatsAppMatchCardModal } from './WhatsAppMatchCardModal';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import {
  BarChart3,
  Download,
  ListOrdered,
  Share2,
  Trophy,
  Users,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';

interface MatchCenterViewProps {
  match: Match;
  team1: Team;
  team2: Team;
  activeTournamentId: string;
  tournamentName?: string;
  recentMatches?: Match[];
  getTeam: (id: string) => Team | undefined;
}

type MatchTab = 'summary' | 'scorecard' | 'overs' | 'graphs' | 'squads';

function getBallPillClass(ball: Ball): string {
  if (ball.isWicket) return 'bg-destructive text-destructive-foreground border-destructive font-black';
  if (ball.runs === 6 && !ball.isExtra) return 'bg-amber-500 text-black border-amber-600/40 font-black';
  if (ball.runs === 4 && !ball.isExtra) return 'bg-emerald-600 text-white border-emerald-700/40 font-black';
  if (ball.isWide || ball.isNoBall) return 'bg-amber-500/20 text-amber-400 border-amber-500/45 font-bold';
  if (ball.runs === 0) return 'bg-muted/70 text-muted-foreground border-border font-bold';
  return 'bg-card text-foreground border-border font-bold';
}

function getBallLabel(ball: Ball): string {
  if (ball.isWicket) return 'W';
  if (ball.isWide) return ball.runs > 1 ? `${ball.runs}Wd` : 'Wd';
  if (ball.isNoBall) return ball.runs > 1 ? `${ball.runs}Nb` : 'Nb';
  if (ball.runs === 0) return '•';
  return String(ball.runs);
}

export function MatchCenterView({
  match,
  team1,
  team2,
  activeTournamentId,
  tournamentName,
  recentMatches = [],
  getTeam,
}: MatchCenterViewProps) {
  const isCompleted = match.status === 'completed';
  const isLive = match.status === 'live' || match.status === 'super_over';

  const [activeTab, setActiveTab] = useState<MatchTab>('summary');
  const [selectedInningsNum, setSelectedInningsNum] = useState<'1' | '2'>(
    match.currentInnings === 2 && match.innings2 ? '2' : '1'
  );

  useEffect(() => {
    setActiveTab('summary');
    setSelectedInningsNum(match.currentInnings === 2 && match.innings2 ? '2' : '1');
  }, [match.id, match.currentInnings, match.innings2]);

  const inn1 = match.innings1;
  const inn2 = match.innings2;

  const liveInnings: Innings | null =
    match.currentInnings === 2 && inn2 ? inn2 : inn1 || inn2 || null;

  const activeInnings: Innings | null =
    selectedInningsNum === '2' && inn2 ? inn2 : inn1 || inn2 || null;

  const liveTeams = liveInnings
    ? resolveInningsTeams(liveInnings, team1, team2)
    : { battingTeam: team1, bowlingTeam: team2 };

  const selectedTeams = activeInnings
    ? resolveInningsTeams(activeInnings, team1, team2)
    : { battingTeam: team1, bowlingTeam: team2 };

  const inn1Teams = inn1 ? resolveInningsTeams(inn1, team1, team2) : { battingTeam: team1, bowlingTeam: team2 };
  const inn2Teams = inn2 ? resolveInningsTeams(inn2, team1, team2) : { battingTeam: team2, bowlingTeam: team1 };

  const allLiveBalls = useMemo(
    () => (liveInnings?.overs || []).flatMap((o) => o.balls || []),
    [liveInnings?.overs]
  );

  const resultText = useMemo(() => computeResultText(match, team1, team2), [match, team1, team2]);
  const topPerformers = useMemo(() => computeTopPerformers(match, team1, team2), [match, team1, team2]);

  const totalLiveBalls = liveInnings
    ? liveInnings.overs.reduce((acc, o) => acc + o.balls.filter((b) => !b.isWide && !b.isNoBall).length, 0) ||
      liveInnings.currentOver * 6 + liveInnings.currentBall
    : 0;
  const crr =
    liveInnings && totalLiveBalls > 0
      ? ((getScoredRuns(liveInnings) / totalLiveBalls) * 6).toFixed(2)
      : '0.00';
  const ballsRemaining = Math.max(0, MATCH_CONSTANTS.MAX_OVERS * 6 - totalLiveBalls);
  const target = match.currentInnings === 2 && inn1 ? inn1.runs + 1 : null;
  const runsNeeded = target !== null && liveInnings ? Math.max(0, target - liveInnings.runs) : null;
  const rrr =
    runsNeeded !== null && runsNeeded > 0 && ballsRemaining > 0
      ? ((runsNeeded / ballsRemaining) * 6).toFixed(2)
      : null;

  const partnership = liveInnings ? computeCurrentPartnership(liveInnings, liveTeams.battingTeam) : null;
  const lastWicket = liveInnings ? computeLastWicket(liveInnings, liveTeams.battingTeam) : null;

  // Scorecard derived data for selected innings
  const extras = activeInnings ? computeInningsExtras(activeInnings) : null;
  const fow = activeInnings ? computeFallOfWickets(activeInnings, selectedTeams.battingTeam) : [];
  const didNotBat = activeInnings ? computeDidNotBat(match, activeInnings, selectedTeams.battingTeam) : [];
  const maidensMap = activeInnings ? computeBowlerMaidens(activeInnings) : {};
  const overSummaries = activeInnings ? computeOverSummaries(activeInnings, selectedTeams.bowlingTeam) : [];

  const handleDownloadExcel = () => {
    const res = exportMatchToExcel(match, team1, team2, { tournamentName });
    toast.success(`Downloaded ${res.fileName}`);
  };

  const tabItems: { id: MatchTab; label: string }[] = [
    { id: 'summary', label: isLive ? 'Live' : 'Summary' },
    { id: 'scorecard', label: 'Scorecard' },
    { id: 'overs', label: 'Overs' },
    { id: 'graphs', label: 'Graphs' },
    { id: 'squads', label: 'Squads' },
  ];

  const otherCompletedMatches = recentMatches
    .filter((m) => m.id !== match.id && m.status === 'completed')
    .slice(-4)
    .reverse();

  const renderInningsSwitcher = () => {
    if (!inn1 || !inn2) return null;
    return (
      <div className="inline-flex p-1 rounded-lg bg-muted border border-border gap-1 w-full sm:w-auto">
        <Button
          type="button"
          size="sm"
          variant={selectedInningsNum === '1' ? 'default' : 'ghost'}
          onClick={() => setSelectedInningsNum('1')}
          className="flex-1 sm:flex-initial min-h-[38px] px-3 text-xs font-bold rounded-md tabular-nums"
        >
          1st Inn: {getShortTeamLabel(inn1Teams.battingTeam)} ({inn1.runs}/{inn1.wickets})
        </Button>
        <Button
          type="button"
          size="sm"
          variant={selectedInningsNum === '2' ? 'default' : 'ghost'}
          onClick={() => setSelectedInningsNum('2')}
          className="flex-1 sm:flex-initial min-h-[38px] px-3 text-xs font-bold rounded-md tabular-nums"
        >
          2nd Inn: {getShortTeamLabel(inn2Teams.battingTeam)} ({inn2.runs}/{inn2.wickets})
        </Button>
      </div>
    );
  };

  // Current batters & bowler mini-table (Cricbuzz style)
  const renderLiveMiniTable = () => {
    if (!liveInnings) return null;
    const striker = (liveTeams.battingTeam.players || []).find(
      (p) => p.id === liveInnings.currentBatsmanId
    );
    const nonStriker = (liveTeams.battingTeam.players || []).find(
      (p) => p.id === liveInnings.nonStrikerBatsmanId
    );
    const bowler = (liveTeams.bowlingTeam.players || []).find(
      (p) => p.id === liveInnings.currentBowlerId
    );

    const battersList = [
      { player: striker, isStriker: true, stats: liveInnings.batterStats[liveInnings.currentBatsmanId || ''] },
      { player: nonStriker, isStriker: false, stats: liveInnings.batterStats[liveInnings.nonStrikerBatsmanId || ''] },
    ].filter((b) => b.player);

    const bowlerStats = liveInnings.bowlerStats[liveInnings.currentBowlerId || ''];
    const bowlerBalls = bowlerStats ? bowlerStats.overs * 6 + bowlerStats.balls : 0;
    const bowlerEcon =
      bowlerStats && bowlerBalls > 0 ? ((bowlerStats.runs / bowlerBalls) * 6).toFixed(2) : '0.00';
    const liveMaidens = computeBowlerMaidens(liveInnings);

    return (
      <Card className="broadcast-card overflow-hidden font-sans">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40 border-b border-border/80">
                <TableHead className="text-[11px] font-bold uppercase tracking-wide h-9">Batter</TableHead>
                <TableHead className="text-right text-[11px] font-bold h-9 w-10">R</TableHead>
                <TableHead className="text-right text-[11px] font-bold h-9 w-10">B</TableHead>
                <TableHead className="text-right text-[11px] font-bold h-9 w-10">4s</TableHead>
                <TableHead className="text-right text-[11px] font-bold h-9 w-10">6s</TableHead>
                <TableHead className="text-right text-[11px] font-bold h-9 w-14">SR</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {battersList.map(({ player, isStriker, stats }) => {
                const sr =
                  stats && stats.ballsFaced > 0 ? ((stats.runs / stats.ballsFaced) * 100).toFixed(1) : '0.0';
                return (
                  <TableRow key={player!.id} className={cn('border-b border-border/60', isStriker && 'bg-primary/5')}>
                    <TableCell className="py-2 font-semibold text-xs sm:text-sm text-foreground">
                      <Link to={`/players/${player!.id}`} className="hover:text-primary transition-colors">
                        {player!.name}
                        {isStriker && <span className="text-primary font-black ml-0.5">*</span>}
                      </Link>
                    </TableCell>
                    <TableCell className="text-right py-2 font-bold text-xs sm:text-sm tabular-nums">
                      {stats?.runs || 0}
                    </TableCell>
                    <TableCell className="text-right py-2 text-xs sm:text-sm text-muted-foreground tabular-nums">
                      {stats?.ballsFaced || 0}
                    </TableCell>
                    <TableCell className="text-right py-2 text-xs sm:text-sm text-muted-foreground tabular-nums">
                      {stats?.fours || 0}
                    </TableCell>
                    <TableCell className="text-right py-2 text-xs sm:text-sm text-muted-foreground tabular-nums">
                      {stats?.sixes || 0}
                    </TableCell>
                    <TableCell className="text-right py-2 text-xs sm:text-sm font-mono text-muted-foreground tabular-nums">
                      {sr}
                    </TableCell>
                  </TableRow>
                );
              })}
              {battersList.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-3 text-center text-xs text-muted-foreground">
                    Batters not selected yet
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Inline Current Bowler Table */}
        <div className="overflow-x-auto border-t border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40 border-b border-border/80">
                <TableHead className="text-[11px] font-bold uppercase tracking-wide h-9">Bowler</TableHead>
                <TableHead className="text-right text-[11px] font-bold h-9 w-11">O</TableHead>
                <TableHead className="text-right text-[11px] font-bold h-9 w-9">M</TableHead>
                <TableHead className="text-right text-[11px] font-bold h-9 w-10">R</TableHead>
                <TableHead className="text-right text-[11px] font-bold h-9 w-10">W</TableHead>
                <TableHead className="text-right text-[11px] font-bold h-9 w-14">ECO</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bowler ? (
                <TableRow>
                  <TableCell className="py-2 font-semibold text-xs sm:text-sm text-foreground">
                    <Link to={`/players/${bowler.id}`} className="hover:text-primary transition-colors">
                      {bowler.name}*
                    </Link>
                  </TableCell>
                  <TableCell className="text-right py-2 text-xs sm:text-sm text-muted-foreground tabular-nums">
                    {bowlerStats?.overs || 0}.{bowlerStats?.balls || 0}
                  </TableCell>
                  <TableCell className="text-right py-2 text-xs sm:text-sm text-muted-foreground tabular-nums">
                    {liveMaidens[bowler.id] || bowlerStats?.maidens || 0}
                  </TableCell>
                  <TableCell className="text-right py-2 text-xs sm:text-sm text-muted-foreground tabular-nums">
                    {bowlerStats?.runs || 0}
                  </TableCell>
                  <TableCell className="text-right py-2 font-bold text-xs sm:text-sm text-primary tabular-nums">
                    {bowlerStats?.wickets || 0}
                  </TableCell>
                  <TableCell className="text-right py-2 text-xs sm:text-sm font-mono text-muted-foreground tabular-nums">
                    {bowlerEcon}
                  </TableCell>
                </TableRow>
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="py-3 text-center text-xs text-muted-foreground">
                    Bowler not selected yet
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Cricbuzz Key Stats Strip: Partnership & Last Wicket */}
        <div className="px-3.5 py-2.5 bg-muted/30 border-t border-border/80 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs tabular-nums">
          {partnership && (
            <div>
              <span className="text-muted-foreground font-medium">P&apos;ship: </span>
              <span className="font-bold text-foreground">
                {partnership.runs}({partnership.balls})
              </span>
            </div>
          )}
          {lastWicket && (
            <div className="min-w-0">
              <span className="text-muted-foreground font-medium">Last Wkt: </span>
              <span className="font-semibold text-foreground">
                {lastWicket.playerName} {lastWicket.runs}({lastWicket.balls})
              </span>
              <span className="text-muted-foreground ml-1">
                — {lastWicket.score}/{liveInnings.wickets} ({lastWicket.overLabel} ov)
              </span>
            </div>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-3.5 font-sans">
      {/* Compact Cricbuzz/CricHeroes Match Header Card */}
      <Card className="broadcast-card overflow-hidden">
        <div
          className="h-1 w-full"
          style={{
            background: `linear-gradient(90deg, hsl(${team1.primaryColor || '48 96% 53%'}), hsl(${team2.primaryColor || '160 84% 39%'}))`,
          }}
        />

        {/* Header Meta & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-5 py-2 border-b border-border/80 bg-muted/30">
          <div className="flex flex-wrap items-center gap-2 min-w-0 text-xs">
            {match.status === 'super_over' ? (
              <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-400">
                <Zap className="w-3 h-3" /> Super Over
              </span>
            ) : isLive ? (
              <span className="inline-flex items-center gap-1.5 rounded bg-rose-500/15 border border-rose-500/35 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-rose-400">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                Live
              </span>
            ) : (
              <Badge variant="secondary" className="text-[10px] font-black uppercase px-2 py-0">
                Result
              </Badge>
            )}
            <span className="font-bold text-foreground truncate">
              {MATCH_TYPE_LABELS[match.matchType]}
              {match.matchType === 'group' && match.group ? ` • Group ${match.group}` : ''}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isCompleted && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 gap-1 px-2.5 text-[11px] font-semibold"
                onClick={handleDownloadExcel}
              >
                <Download className="w-3 h-3 text-emerald-400" />
                <span className="hidden sm:inline">Excel</span>
              </Button>
            )}
            <WhatsAppMatchCardModal
              match={match}
              team1={team1}
              team2={team2}
              triggerButton={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 gap-1 px-2.5 text-[11px] font-semibold"
                >
                  <Share2 className="w-3 h-3" />
                  <span>Share</span>
                </Button>
              }
            />
          </div>
        </div>

        {/* Free Hit Banner */}
        {isLive && liveInnings?.isFreeHit && (
          <div className="bg-amber-500 text-black px-4 py-1.5 flex items-center justify-between text-[11px] font-black uppercase tracking-wider">
            <span className="inline-flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 fill-black" /> Free Hit Active
            </span>
            <span>Run Out Only</span>
          </div>
        )}

        {/* Dual Team Score Summary Lines */}
        <CardContent className="p-3.5 sm:px-5 sm:py-4 space-y-2.5">
          {/* Team 1 / Innings 1 Line */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <TeamBadge team={inn1Teams.battingTeam} size="sm" showName={false} className="shrink-0" />
              <span
                className={cn(
                  'text-sm sm:text-base truncate',
                  (isLive && match.currentInnings === 1) || match.winner === inn1Teams.battingTeam.id
                    ? 'font-bold text-foreground'
                    : 'font-medium text-muted-foreground'
                )}
              >
                {inn1Teams.battingTeam.name}
              </span>
              {inn1 && (inn1.carryoverRuns || 0) > 0 && (
                <Badge variant="outline" className="text-[10px] font-bold text-primary border-primary/40 px-1.5 py-0 shrink-0">
                  +{inn1.carryoverRuns} lead
                </Badge>
              )}
            </div>
            <div className="text-right tabular-nums shrink-0">
              <span
                className={cn(
                  'text-lg sm:text-2xl font-bold tracking-tight',
                  (isLive && match.currentInnings === 1) || match.winner === inn1Teams.battingTeam.id
                    ? 'text-foreground'
                    : 'text-muted-foreground'
                )}
              >
                {inn1 ? `${inn1.runs}/${inn1.wickets}` : '-'}
              </span>
              {inn1 && (
                <span className="text-xs sm:text-sm text-muted-foreground ml-1.5">
                  ({inn1.currentOver}.{inn1.currentBall})
                </span>
              )}
            </div>
          </div>

          {/* Team 2 / Innings 2 Line */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <TeamBadge team={inn2Teams.battingTeam} size="sm" showName={false} className="shrink-0" />
              <span
                className={cn(
                  'text-sm sm:text-base truncate',
                  (isLive && match.currentInnings === 2) || match.winner === inn2Teams.battingTeam.id
                    ? 'font-bold text-foreground'
                    : 'font-medium text-muted-foreground'
                )}
              >
                {inn2Teams.battingTeam.name}
              </span>
              {((inn2?.carryoverRuns || 0) > 0 ||
                (!inn2 && match.tournamentId === 'kapl-3-womens' && match.carryover?.teamId === inn2Teams.battingTeam.id && match.carryover.runs > 0)) && (
                <Badge variant="outline" className="text-[10px] font-bold text-primary border-primary/40 px-1.5 py-0 shrink-0">
                  +{inn2?.carryoverRuns || match.carryover?.runs} lead
                </Badge>
              )}
            </div>
            <div className="text-right tabular-nums shrink-0">
              {inn2 ? (
                <>
                  <span
                    className={cn(
                      'text-lg sm:text-2xl font-bold tracking-tight',
                      (isLive && match.currentInnings === 2) || match.winner === inn2Teams.battingTeam.id
                        ? 'text-foreground'
                        : 'text-muted-foreground'
                    )}
                  >
                    {inn2.runs}/{inn2.wickets}
                  </span>
                  <span className="text-xs sm:text-sm text-muted-foreground ml-1.5">
                    ({inn2.currentOver}.{inn2.currentBall})
                  </span>
                </>
              ) : (
                <span className="text-xs text-muted-foreground font-medium">Yet to bat</span>
              )}
            </div>
          </div>

          {/* Super Over detailed box (live & completed replay) */}
          {match.superOver && (() => {
            const so1 = match.superOver.innings1;
            const so2 = match.superOver.innings2;
            const so1Team = so1 ? resolveInningsTeams(so1, team1, team2).battingTeam : team1;
            const so2Team = so2
              ? resolveInningsTeams(so2, team1, team2).battingTeam
              : so1Team.id === team1.id
              ? team2
              : team1;
            const soTarget =
              match.superOver.currentInnings === 2 && so1 ? so1.runs + 1 : null;
            const soBallsLeft = so2 ? Math.max(0, 6 - (so2.currentBall || 0)) : 6;
            const soNeeded = soTarget !== null && so2 ? Math.max(0, soTarget - so2.runs) : null;

            return (
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/35 p-3 space-y-2.5 text-xs tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-black text-amber-400 uppercase tracking-wider">
                    <Zap className="w-3.5 h-3.5" />
                    Super Over ({MATCH_CONSTANTS.SUPER_OVER_OVERS} ov | {MATCH_CONSTANTS.SUPER_OVER_WICKETS} wkts)
                  </span>
                  {match.status === 'super_over' && soTarget !== null && soNeeded !== null && (
                    <span className="font-bold text-foreground">
                      {soNeeded <= 0
                        ? 'Target reached!'
                        : `Target ${soTarget} • Need ${soNeeded} off ${soBallsLeft}b`}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="rounded-lg bg-card/90 border border-border/80 px-3 py-2 space-y-1.5">
                    <div className="flex items-center justify-between font-bold text-foreground">
                      <span>{getShortTeamLabel(so1Team)}</span>
                      <span>
                        {so1?.runs || 0}/{so1?.wickets || 0}{' '}
                        <span className="font-normal text-muted-foreground">
                          ({so1?.currentOver || 0}.{so1?.currentBall || 0})
                        </span>
                      </span>
                    </div>
                    {so1?.overs?.[0]?.balls && so1.overs[0].balls.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {so1.overs[0].balls.map((ball) => (
                          <span
                            key={ball.id}
                            className={cn(
                              'min-w-6 h-6 px-1 rounded border flex items-center justify-center text-[10px] font-mono',
                              getBallPillClass(ball)
                            )}
                          >
                            {getBallLabel(ball)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-lg bg-card/90 border border-border/80 px-3 py-2 space-y-1.5">
                    <div className="flex items-center justify-between font-bold text-foreground">
                      <span>{getShortTeamLabel(so2Team)}</span>
                      <span>
                        {so2 ? (
                          <>
                            {so2.runs}/{so2.wickets}{' '}
                            <span className="font-normal text-muted-foreground">
                              ({so2.currentOver}.{so2.currentBall})
                            </span>
                          </>
                        ) : (
                          <span className="font-normal text-muted-foreground">Yet to bat</span>
                        )}
                      </span>
                    </div>
                    {so2?.overs?.[0]?.balls && so2.overs[0].balls.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {so2.overs[0].balls.map((ball) => (
                          <span
                            key={ball.id}
                            className={cn(
                              'min-w-6 h-6 px-1 rounded border flex items-center justify-center text-[10px] font-mono',
                              getBallPillClass(ball)
                            )}
                          >
                            {getBallLabel(ball)}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Status / Result & Rates Bar */}
          <div className="pt-2 border-t border-border/70 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm tabular-nums">
            <span className={cn('font-semibold', isLive ? 'text-primary' : 'text-emerald-400')}>
              {resultText}
            </span>
            {isLive && (
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span>
                  CRR <strong className="text-foreground">{crr}</strong>
                </span>
                {rrr && (
                  <span>
                    RRR <strong className="text-primary">{rrr}</strong>
                  </span>
                )}
              </div>
            )}
          </div>
        </CardContent>

        {/* Inline Compact Recent / This Over Strip (Live Only) */}
        {isLive && liveInnings && (
          <BallTicker
            balls={allLiveBalls}
            overs={liveInnings.overs}
            currentOverNumber={liveInnings.currentOver + 1}
            compact
          />
        )}

        {/* 5 Underlined Flat Match Center Tabs */}
        <div
          role="tablist"
          aria-label="Match center sections"
          className="flex items-center border-t border-border overflow-x-auto scrollbar-hide px-1 sm:px-3 bg-card"
        >
          {tabItems.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'min-h-[44px] px-3.5 sm:px-4 text-xs sm:text-sm whitespace-nowrap transition-colors border-b-2 shrink-0 touch-manipulation',
                  isActive
                    ? 'border-primary text-foreground font-bold'
                    : 'border-transparent text-muted-foreground font-medium hover:text-foreground'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Main Content Split: Left 8 cols / Desktop Sticky Rail 4 cols */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 min-w-0 space-y-4">
          {/* TAB 1: LIVE / SUMMARY */}
          {activeTab === 'summary' && (
            <>
              <PlayerOfMatchBanner match={match} />

              {isLive ? (
                <>
                  {renderLiveMiniTable()}
                  <MatchPredictionWidget
                    match={match}
                    team1={team1}
                    team2={team2}
                    className="lg:hidden"
                  />
                </>
              ) : (
                /* Completed Match Key Performers Summary */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <Card className="broadcast-card overflow-hidden">
                    <CardHeader className="p-3 border-b border-border/80 bg-muted/30">
                      <CardTitle className="text-xs font-bold uppercase tracking-wider font-sans text-muted-foreground">
                        Top Batters
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 divide-y divide-border/60">
                      {topPerformers.batters.length === 0 ? (
                        <div className="p-4 text-xs text-muted-foreground text-center">No batting stats</div>
                      ) : (
                        topPerformers.batters.map((b) => (
                          <Link
                            key={`${b.teamName}-${b.playerId}`}
                            to={`/players/${b.playerId}`}
                            className="flex items-center justify-between gap-2 px-3.5 py-2.5 hover:bg-muted/35 text-xs sm:text-sm"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-foreground truncate block">{b.name}</span>
                              <span className="text-[11px] text-muted-foreground">{b.teamName}</span>
                            </div>
                            <span className="font-bold tabular-nums text-foreground shrink-0">
                              {b.runs}{!b.isOut ? '*' : ''}{' '}
                              <span className="font-normal text-muted-foreground text-xs">({b.balls})</span>
                            </span>
                          </Link>
                        ))
                      )}
                    </CardContent>
                  </Card>

                  <Card className="broadcast-card overflow-hidden">
                    <CardHeader className="p-3 border-b border-border/80 bg-muted/30">
                      <CardTitle className="text-xs font-bold uppercase tracking-wider font-sans text-muted-foreground">
                        Top Bowlers
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 divide-y divide-border/60">
                      {topPerformers.bowlers.length === 0 ? (
                        <div className="p-4 text-xs text-muted-foreground text-center">No bowling stats</div>
                      ) : (
                        topPerformers.bowlers.map((b) => (
                          <Link
                            key={`${b.teamName}-${b.playerId}`}
                            to={`/players/${b.playerId}`}
                            className="flex items-center justify-between gap-2 px-3.5 py-2.5 hover:bg-muted/35 text-xs sm:text-sm"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-foreground truncate block">{b.name}</span>
                              <span className="text-[11px] text-muted-foreground">{b.teamName}</span>
                            </div>
                            <span className="font-bold tabular-nums text-primary shrink-0">
                              {b.wickets}/{b.runs}{' '}
                              <span className="font-normal text-muted-foreground text-xs">({b.oversLabel})</span>
                            </span>
                          </Link>
                        ))
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Commentary Feed (with Innings Switcher for Completed Match Replay) */}
              {!isLive && inn1 && inn2 && (
                <div className="pt-1">{renderInningsSwitcher()}</div>
              )}

              {(isLive ? liveInnings : activeInnings) && (
                <LiveCommentaryFeed
                  currentInnings={(isLive ? liveInnings : activeInnings)!}
                  battingTeam={(isLive ? liveTeams : selectedTeams).battingTeam}
                  bowlingTeam={(isLive ? liveTeams : selectedTeams).bowlingTeam}
                  inningsNumber={isLive ? match.currentInnings : selectedInningsNum === '2' ? 2 : 1}
                  isCompletedReplay={!isLive}
                />
              )}
            </>
          )}

          {/* TAB 2: SCORECARD (+ FOW + Yet to Bat + Extras + Maidens) */}
          {activeTab === 'scorecard' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {renderInningsSwitcher()}
                {isCompleted && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadExcel}
                    className="min-h-[38px] text-xs font-semibold gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    Download Scorecard (.xlsx)
                  </Button>
                )}
              </div>

              {activeInnings ? (
                <>
                  {/* Batting Table */}
                  <Card className="broadcast-card overflow-hidden">
                    <CardHeader className="p-3.5 border-b border-border/80 bg-muted/35 flex flex-row items-center justify-between space-y-0">
                      <CardTitle className="text-sm font-bold font-sans truncate">
                        {selectedTeams.battingTeam.name} Innings
                      </CardTitle>
                      <span className="text-sm font-bold tabular-nums text-foreground shrink-0">
                        {activeInnings.runs}/{activeInnings.wickets}{' '}
                        <span className="text-xs font-normal text-muted-foreground">
                          ({activeInnings.currentOver}.{activeInnings.currentBall} ov)
                        </span>
                      </span>
                    </CardHeader>

                    <CardContent className="p-0">
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-muted/25 hover:bg-muted/25">
                              <TableHead className="text-xs font-bold">Batter</TableHead>
                              <TableHead className="text-right text-xs font-bold w-10">R</TableHead>
                              <TableHead className="text-right text-xs font-bold w-10">B</TableHead>
                              <TableHead className="text-right text-xs font-bold w-10">4s</TableHead>
                              <TableHead className="text-right text-xs font-bold w-10">6s</TableHead>
                              <TableHead className="text-right text-xs font-bold w-14">SR</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {activeInnings.battingOrder.map((playerId) => {
                              const player = (selectedTeams.battingTeam.players || []).find(
                                (p) => p.id === playerId
                              );
                              const stats = activeInnings.batterStats[playerId];
                              if (!stats) return null;
                              const name = player?.name || 'Player';
                              const sr =
                                stats.ballsFaced > 0
                                  ? ((stats.runs / stats.ballsFaced) * 100).toFixed(1)
                                  : '0.0';
                              const isCurrentInn =
                                isLive && Number(selectedInningsNum) === match.currentInnings;
                              const isStriker = isCurrentInn && playerId === activeInnings.currentBatsmanId;

                              return (
                                <TableRow key={playerId} className={cn(isStriker && 'bg-primary/5')}>
                                  <TableCell className="py-2 pr-2">
                                    <Link
                                      to={`/players/${playerId}`}
                                      className="font-semibold text-xs sm:text-sm text-foreground hover:text-primary"
                                    >
                                      {name}
                                      {isStriker && <span className="text-primary font-black ml-0.5">*</span>}
                                    </Link>
                                    <div className="text-[11px] text-muted-foreground">
                                      {stats.isOut
                                        ? formatDismissal(stats.dismissalType, stats.dismissalDescription)
                                        : 'not out'}
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-right py-2 font-bold text-xs sm:text-sm tabular-nums">
                                    {stats.runs}
                                  </TableCell>
                                  <TableCell className="text-right py-2 text-xs sm:text-sm text-muted-foreground tabular-nums">
                                    {stats.ballsFaced}
                                  </TableCell>
                                  <TableCell className="text-right py-2 text-xs sm:text-sm text-muted-foreground tabular-nums">
                                    {stats.fours}
                                  </TableCell>
                                  <TableCell className="text-right py-2 text-xs sm:text-sm text-muted-foreground tabular-nums">
                                    {stats.sixes}
                                  </TableCell>
                                  <TableCell className="text-right py-2 text-xs sm:text-sm font-mono text-muted-foreground tabular-nums">
                                    {sr}
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                            {activeInnings.battingOrder.length === 0 && (
                              <TableRow>
                                <TableCell colSpan={6} className="text-center text-muted-foreground text-xs py-6">
                                  Yet to bat
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </div>

                      {/* Extras, Total & Yet to Bat */}
                      <div className="divide-y divide-border/70 border-t border-border text-xs">
                        {extras && (
                          <div className="px-4 py-2.5 flex items-center justify-between tabular-nums">
                            <span className="text-muted-foreground font-semibold">Extras</span>
                            <span className="text-foreground font-bold">
                              {extras.total}{' '}
                              <span className="font-normal text-muted-foreground">
                                (b {extras.byes}, lb {extras.legByes}, w {extras.wides}, nb {extras.noBalls})
                              </span>
                            </span>
                          </div>
                        )}
                        {(activeInnings.carryoverRuns || 0) > 0 && (
                          <div className="px-4 py-2.5 flex items-center justify-between bg-primary/5 tabular-nums">
                            <span className="text-primary font-semibold">
                              Carryover Lead (Match 1)
                            </span>
                            <span className="text-primary font-bold">
                              +{activeInnings.carryoverRuns}
                            </span>
                          </div>
                        )}
                        <div className="px-4 py-2.5 flex items-center justify-between bg-muted/30 tabular-nums">
                          <span className="font-bold text-foreground">Total</span>
                          <span className="font-bold text-foreground">
                            {activeInnings.runs}/{activeInnings.wickets}{' '}
                            <span className="font-normal text-muted-foreground">
                              ({activeInnings.currentOver}.{activeInnings.currentBall} ov / {MATCH_CONSTANTS.MAX_OVERS} ov)
                            </span>
                          </span>
                        </div>
                        {didNotBat.length > 0 && (
                          <div className="px-4 py-2.5 space-y-1">
                            <span className="text-muted-foreground font-semibold block">
                              {isLive && Number(selectedInningsNum) === match.currentInnings
                                ? 'Yet to Bat'
                                : 'Did Not Bat'}
                            </span>
                            <p className="text-foreground leading-relaxed">
                              {didNotBat.map((p) => p.name).join(', ')}
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Fall of Wickets */}
                  {fow.length > 0 && (
                    <Card className="broadcast-card overflow-hidden">
                      <CardHeader className="p-3 border-b border-border/80 bg-muted/35">
                        <CardTitle className="text-xs font-bold uppercase tracking-wider font-sans text-muted-foreground">
                          Fall of Wickets
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="p-3.5 text-xs sm:text-sm leading-relaxed tabular-nums">
                        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                          {fow.map((entry) => (
                            <span key={entry.wicketNumber} className="text-foreground">
                              <strong>
                                {entry.score}-{entry.wicketNumber}
                              </strong>{' '}
                              <span className="text-muted-foreground">
                                ({entry.playerName}, {entry.overLabel} ov)
                              </span>
                            </span>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Bowling Table */}
                  <Card className="broadcast-card overflow-hidden">
                    <CardHeader className="p-3.5 border-b border-border/80 bg-muted/35">
                      <CardTitle className="text-sm font-bold font-sans truncate">
                        {selectedTeams.bowlingTeam.name} — Bowling
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-muted/25 hover:bg-muted/25">
                              <TableHead className="text-xs font-bold">Bowler</TableHead>
                              <TableHead className="text-right text-xs font-bold w-11">O</TableHead>
                              <TableHead className="text-right text-xs font-bold w-9">M</TableHead>
                              <TableHead className="text-right text-xs font-bold w-10">R</TableHead>
                              <TableHead className="text-right text-xs font-bold w-10">W</TableHead>
                              <TableHead className="text-right text-xs font-bold w-14">Econ</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {Object.entries(activeInnings.bowlerStats).map(([playerId, stats]) => {
                              const player = (selectedTeams.bowlingTeam.players || []).find(
                                (p) => p.id === playerId
                              );
                              const name = player?.name || 'Player';
                              const totalOvers = stats.overs + stats.balls / 6;
                              const economy = totalOvers > 0 ? (stats.runs / totalOvers).toFixed(2) : '0.00';
                              const isCurrentInn =
                                isLive && Number(selectedInningsNum) === match.currentInnings;
                              const isBowling = isCurrentInn && playerId === activeInnings.currentBowlerId;

                              return (
                                <TableRow key={playerId} className={cn(isBowling && 'bg-primary/5')}>
                                  <TableCell className="py-2 pr-2 font-semibold text-xs sm:text-sm">
                                    <Link to={`/players/${playerId}`} className="text-foreground hover:text-primary">
                                      {name}
                                      {isBowling && <span className="text-primary font-black ml-0.5">*</span>}
                                    </Link>
                                  </TableCell>
                                  <TableCell className="text-right py-2 text-xs sm:text-sm text-muted-foreground tabular-nums">
                                    {stats.overs}.{stats.balls}
                                  </TableCell>
                                  <TableCell className="text-right py-2 text-xs sm:text-sm text-muted-foreground tabular-nums">
                                    {maidensMap[playerId] || stats.maidens || 0}
                                  </TableCell>
                                  <TableCell className="text-right py-2 text-xs sm:text-sm text-muted-foreground tabular-nums">
                                    {stats.runs}
                                  </TableCell>
                                  <TableCell className="text-right py-2 font-bold text-xs sm:text-sm text-primary tabular-nums">
                                    {stats.wickets}
                                  </TableCell>
                                  <TableCell className="text-right py-2 text-xs sm:text-sm font-mono text-muted-foreground tabular-nums">
                                    {economy}
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                            {Object.keys(activeInnings.bowlerStats).length === 0 && (
                              <TableRow>
                                <TableCell colSpan={6} className="text-center text-muted-foreground text-xs py-6">
                                  Yet to bowl
                                </TableCell>
                              </TableRow>
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <Card className="broadcast-card">
                  <CardContent className="p-8 text-center text-sm text-muted-foreground">
                    Scorecard data is not available for this innings yet.
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* TAB 3: OVERS (Bowler Name + Ball Pills + Running Score per Over) */}
          {activeTab === 'overs' && (
            <div className="space-y-4">
              {renderInningsSwitcher()}

              <Card className="broadcast-card overflow-hidden">
                <CardHeader className="p-3.5 border-b border-border/80 bg-muted/35 flex flex-row items-center justify-between space-y-0">
                  <CardTitle className="text-sm font-bold flex items-center gap-2 font-sans">
                    <ListOrdered className="w-4 h-4 text-primary shrink-0" />
                    <span>Over-by-Over Summary</span>
                  </CardTitle>
                  <span className="text-xs text-muted-foreground">
                    {selectedTeams.battingTeam.shortName || selectedTeams.battingTeam.name}
                  </span>
                </CardHeader>
                <CardContent className="p-0 divide-y divide-border/70">
                  {overSummaries.length === 0 ? (
                    <div className="p-8 text-center text-sm text-muted-foreground">
                      No overs bowled yet.
                    </div>
                  ) : (
                    [...overSummaries].reverse().map((ov) => (
                      <div key={ov.overNumber} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 shrink-0 text-center tabular-nums">
                            <div className="text-xs font-black text-foreground">Ov {ov.overNumber}</div>
                            <div className="text-[11px] font-bold text-primary">
                              {ov.runs} run{ov.runs === 1 ? '' : 's'}
                            </div>
                          </div>

                          <div className="space-y-1.5 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-semibold text-foreground truncate">
                                {ov.bowlerName}
                              </span>
                              {ov.wickets > 0 && (
                                <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
                                  {ov.wickets} wkt{ov.wickets > 1 ? 's' : ''}
                                </Badge>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 flex-wrap tabular-nums">
                              {ov.balls.length > 0 ? (
                                ov.balls.map((ball) => (
                                  <span
                                    key={ball.id}
                                    className={cn(
                                      'min-w-7 h-7 px-1.5 rounded-md border flex items-center justify-center text-xs font-mono',
                                      getBallPillClass(ball)
                                    )}
                                  >
                                    {getBallLabel(ball)}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-muted-foreground">Awaiting delivery</span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-left sm:text-right shrink-0 pl-[60px] sm:pl-0 tabular-nums">
                          <div className="text-sm font-bold text-foreground">
                            {ov.scoreAfter}/{ov.wicketsAfter}
                          </div>
                          <div className="text-[10px] text-muted-foreground uppercase tracking-wide">
                            {ov.isComplete ? 'End of Over' : 'In Progress'}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* TAB 4: GRAPHS */}
          {activeTab === 'graphs' && (
            <Suspense
              fallback={
                <Card className="broadcast-card">
                  <CardContent className="py-12 text-center text-xs text-muted-foreground animate-pulse">
                    Loading match graphs...
                  </CardContent>
                </Card>
              }
            >
              <MatchGraphsTab match={match} team1={team1} team2={team2} />
            </Suspense>
          )}

          {/* TAB 5: SQUADS */}
          {activeTab === 'squads' && (
            <MatchSquadsTab
              match={match}
              team1={team1}
              team2={team2}
              tournamentName={tournamentName}
            />
          )}
        </div>

        {/* Desktop Sticky Right Rail */}
        <aside className="hidden lg:flex lg:col-span-4 lg:sticky lg:top-16 flex-col gap-4">
          {isLive && liveInnings ? (
            <>
              <MatchPredictionWidget match={match} team1={team1} team2={team2} />
              <LiveMatchPulseCard
                match={match}
                currentInnings={liveInnings}
                activeTournamentId={activeTournamentId}
                getTeam={getTeam}
                onOpenSchedule={() => setActiveTab('graphs')}
                actionLabel="Open Match Graphs & Stats"
              />
            </>
          ) : (
            <>
              {/* Completed Match Quick Summary Card */}
              <Card className="broadcast-card overflow-hidden">
                <CardHeader className="p-3.5 border-b border-border/80 bg-muted/35">
                  <CardTitle className="text-xs font-bold uppercase tracking-wider font-sans text-muted-foreground flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-primary" />
                    Match Snapshot
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3.5 space-y-3 text-xs">
                  <p className="font-bold text-sm text-emerald-400">{resultText}</p>
                  {match.playerOfTheMatchName && (
                    <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30">
                      <span className="text-[10px] font-black uppercase text-amber-400 block">
                        Player of the Match
                      </span>
                      <span className="font-bold text-foreground">{match.playerOfTheMatchName}</span>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-xs font-semibold gap-1.5"
                      onClick={() => setActiveTab('graphs')}
                    >
                      <BarChart3 className="w-3.5 h-3.5 text-primary" />
                      Graphs
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-xs font-semibold gap-1.5"
                      onClick={() => setActiveTab('squads')}
                    >
                      <Users className="w-3.5 h-3.5 text-primary" />
                      Squads
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Matches Switcher Rail */}
              {otherCompletedMatches.length > 0 && (
                <Card className="broadcast-card overflow-hidden">
                  <CardHeader className="p-3.5 border-b border-border/80 bg-muted/35 flex flex-row items-center justify-between space-y-0">
                    <CardTitle className="text-xs font-bold uppercase tracking-wider font-sans text-muted-foreground">
                      More Matches
                    </CardTitle>
                    <Link to="/matches" className="text-[11px] font-semibold text-primary hover:underline">
                      View All
                    </Link>
                  </CardHeader>
                  <CardContent className="p-0 divide-y divide-border/60">
                    {otherCompletedMatches.map((m) => {
                      const mt1 = getTeam(m.team1Id);
                      const mt2 = getTeam(m.team2Id);
                      if (!mt1 || !mt2) return null;
                      return (
                        <Link
                          key={m.id}
                          to={`/match/${m.id}`}
                          className="flex items-center justify-between gap-2 px-3.5 py-2.5 hover:bg-muted/35 transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-foreground truncate">
                              {getShortTeamLabel(mt1)} vs {getShortTeamLabel(mt2)}
                            </div>
                            <div className="text-[11px] text-muted-foreground truncate">
                              {computeResultText(m, mt1, mt2)}
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                        </Link>
                      );
                    })}
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
