import { useEffect, useState } from 'react';
import { Team, Innings, Match } from '@/lib/cricketTypes';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TeamBadge } from './TeamBadge';
import { MATCH_CONSTANTS } from '@/lib/matchConstants';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { WhatsAppMatchCardModal } from './WhatsAppMatchCardModal';
import { CircleDot, Trophy, User } from 'lucide-react';

interface ActivePlayersGridProps {
  battingTeam: Team;
  bowlingTeam: Team;
  currentInnings: Innings;
  className?: string;
}

interface MatchScorecardViewProps {
  match: Match;
  team1: Team;
  team2: Team;
  className?: string;
}

interface PlayerOfMatchBannerProps {
  match: Match;
  className?: string;
}

interface LastMatchResultProps {
  match: Match;
  team1: Team;
  team2: Team;
  winnerTeam: Team | null;
  className?: string;
}

interface LiveMatchInfoProps {
  match: Match;
  battingTeam: Team;
  bowlingTeam: Team;
  currentInnings: Innings;
  team1: Team;
  team2: Team;
  className?: string;
}

function computeExtras(innings: Innings): { total: number; wides: number; noBalls: number; byes: number } {
  let wides = 0;
  let noBalls = 0;
  let byes = 0;

  (innings.overs || []).forEach((over) => {
    (over.balls || []).forEach((ball) => {
      if (ball.isWide) {
        wides += ball.extraRuns ?? Math.max(1, ball.runs - (ball.runsOffBat || 0));
      } else if (ball.isNoBall) {
        noBalls += ball.extraRuns ?? Math.max(1, ball.runs - (ball.runsOffBat || 0));
      } else if (ball.extraType === 'bye' || ball.extraType === 'leg_bye') {
        byes += ball.extraRuns ?? ball.runs;
      }
    });
  });

  return { total: wides + noBalls + byes, wides, noBalls, byes };
}

export function PlayerOfMatchBanner({ match, className }: PlayerOfMatchBannerProps) {
  if (!match.playerOfTheMatchName) return null;

  return (
    <Card className={cn('broadcast-card border-amber-500/40 bg-amber-500/10', className)}>
      <CardContent className="p-3.5 sm:p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/35 text-amber-400 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 block">
              Player of the Match
            </span>
            <p className="font-bold text-sm sm:text-base text-foreground truncate">
              {match.playerOfTheMatchName}
            </p>
            {match.playerOfTheMatchReason && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {match.playerOfTheMatchReason}
              </p>
            )}
          </div>
        </div>
        <Badge className="bg-amber-500 text-black font-black text-[11px] px-2.5 py-0.5 shrink-0">
          POTM
        </Badge>
      </CardContent>
    </Card>
  );
}

export function ActivePlayersGrid({
  battingTeam,
  bowlingTeam,
  currentInnings,
  className,
}: ActivePlayersGridProps) {
  const striker = (battingTeam?.players || []).find((p) => p.id === currentInnings.currentBatsmanId);
  const nonStriker = (battingTeam?.players || []).find((p) => p.id === currentInnings.nonStrikerBatsmanId);
  const bowler = (bowlingTeam?.players || []).find((p) => p.id === currentInnings.currentBowlerId);

  const strikerStats = currentInnings.batterStats[currentInnings.currentBatsmanId || ''];
  const nonStrikerStats = currentInnings.batterStats[currentInnings.nonStrikerBatsmanId || ''];
  const bowlerStats = currentInnings.bowlerStats[currentInnings.currentBowlerId || ''];

  const strikerSR =
    strikerStats && strikerStats.ballsFaced > 0
      ? ((strikerStats.runs / strikerStats.ballsFaced) * 100).toFixed(0)
      : '0';
  const nonStrikerSR =
    nonStrikerStats && nonStrikerStats.ballsFaced > 0
      ? ((nonStrikerStats.runs / nonStrikerStats.ballsFaced) * 100).toFixed(0)
      : '0';

  const bowlerTotalBalls = bowlerStats ? bowlerStats.overs * 6 + bowlerStats.balls : 0;
  const bowlerEcon =
    bowlerStats && bowlerTotalBalls > 0
      ? ((bowlerStats.runs / bowlerTotalBalls) * 6).toFixed(1)
      : '0.0';

  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-2 gap-3.5', className)}>
      {/* Batters at the Crease */}
      <Card className="broadcast-card">
        <CardContent className="p-3.5 sm:p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-border/70">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-foreground">
              <CircleDot className="w-3.5 h-3.5 text-primary" />
              Batters
            </span>
            <span className="text-xs font-medium text-muted-foreground truncate">
              {battingTeam.shortName || battingTeam.name}
            </span>
          </div>

          <div className="space-y-2">
            {/* Striker */}
            {striker ? (
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-primary/10 border border-primary/30">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                  <span className="font-bold text-sm text-foreground truncate">{striker.name}*</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs sm:text-sm tabular-nums shrink-0">
                  <span className="font-black text-foreground">
                    {strikerStats?.runs || 0}
                    <span className="font-normal text-muted-foreground ml-0.5">
                      ({strikerStats?.ballsFaced || 0})
                    </span>
                  </span>
                  <span className="text-[11px] text-muted-foreground hidden sm:inline">
                    {strikerStats?.fours || 0}×4 · {strikerStats?.sixes || 0}×6
                  </span>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    SR {strikerSR}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-2.5 rounded-xl bg-muted/40 text-center text-xs text-muted-foreground">
                Striker not selected
              </div>
            )}

            {/* Non-Striker */}
            {nonStriker ? (
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-muted/45 border border-border/70">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 shrink-0" />
                  <span className="font-medium text-sm text-foreground truncate">{nonStriker.name}</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs sm:text-sm tabular-nums shrink-0">
                  <span className="font-bold text-foreground">
                    {nonStrikerStats?.runs || 0}
                    <span className="font-normal text-muted-foreground ml-0.5">
                      ({nonStrikerStats?.ballsFaced || 0})
                    </span>
                  </span>
                  <span className="text-[11px] text-muted-foreground hidden sm:inline">
                    {nonStrikerStats?.fours || 0}×4 · {nonStrikerStats?.sixes || 0}×6
                  </span>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    SR {nonStrikerSR}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-2.5 rounded-xl bg-muted/40 text-center text-xs text-muted-foreground">
                Non-striker not selected
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Current Bowler */}
      <Card className="broadcast-card flex flex-col justify-between">
        <CardContent className="p-3.5 sm:p-4 space-y-2.5 flex-1 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-border/70">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-foreground">
              <User className="w-3.5 h-3.5 text-rose-400" />
              Bowler
            </span>
            <span className="text-xs font-medium text-muted-foreground truncate">
              {bowlingTeam.shortName || bowlingTeam.name}
            </span>
          </div>

          {bowler ? (
            <div className="p-3 rounded-xl bg-muted/45 border border-border/70 space-y-3 my-auto">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm sm:text-base text-foreground truncate">
                  {bowler.name}
                </span>
                <span className="text-[11px] font-semibold text-muted-foreground tabular-nums">
                  {bowlerStats?.wides || 0}Wd · {bowlerStats?.noBalls || 0}Nb
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center tabular-nums pt-1 border-t border-border/60">
                <div>
                  <div className="text-sm sm:text-base font-bold text-foreground">
                    {bowlerStats?.overs || 0}.{bowlerStats?.balls || 0}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Overs</div>
                </div>
                <div>
                  <div className="text-sm sm:text-base font-bold text-foreground">
                    {bowlerStats?.runs || 0}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Runs</div>
                </div>
                <div>
                  <div className="text-sm sm:text-base font-black text-primary">
                    {bowlerStats?.wickets || 0}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Wkts</div>
                </div>
                <div>
                  <div className="text-sm sm:text-base font-bold text-foreground">{bowlerEcon}</div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Econ</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-muted/40 text-center text-xs text-muted-foreground my-auto">
              Bowler not selected
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function MatchScorecardView({ match, team1, team2, className }: MatchScorecardViewProps) {
  const defaultTab = match.currentInnings === 2 && match.innings2 ? '2' : '1';
  const [selectedInnings, setSelectedInnings] = useState<'1' | '2'>(defaultTab);

  useEffect(() => {
    setSelectedInnings(match.currentInnings === 2 && match.innings2 ? '2' : '1');
  }, [match.id, match.currentInnings, match.innings2]);

  const inn1 = match.innings1;
  const inn2 = match.innings2;
  const activeInnings = selectedInnings === '2' && inn2 ? inn2 : inn1;

  if (!activeInnings) {
    return (
      <Card className={cn('broadcast-card', className)}>
        <CardContent className="p-6 text-center text-sm text-muted-foreground">
          Scorecard will appear once the first ball is bowled.
        </CardContent>
      </Card>
    );
  }

  const resolveTeam = (teamId: string, fallback: Team) => {
    if (team1.id === teamId) return team1;
    if (team2.id === teamId) return team2;
    return fallback;
  };

  const innBatTeam = resolveTeam(activeInnings.battingTeamId, team1);
  const innBowlTeam = resolveTeam(activeInnings.bowlingTeamId, team2);
  const extras = computeExtras(activeInnings);

  const inn1Team = inn1 ? resolveTeam(inn1.battingTeamId, team1) : team1;
  const inn2Team = inn2 ? resolveTeam(inn2.battingTeamId, team2) : team2;

  return (
    <div className={cn('space-y-4', className)}>
      {/* Innings Selector when both innings exist */}
      {inn1 && inn2 && (
        <div className="inline-flex p-1 rounded-xl bg-muted border border-border gap-1 w-full sm:w-auto">
          <Button
            type="button"
            size="sm"
            variant={selectedInnings === '1' ? 'default' : 'ghost'}
            onClick={() => setSelectedInnings('1')}
            className="flex-1 sm:flex-initial min-h-[40px] px-3.5 text-xs font-bold rounded-lg tabular-nums"
          >
            1st Inn: {inn1Team.shortName || inn1Team.name} ({inn1.runs}/{inn1.wickets})
          </Button>
          <Button
            type="button"
            size="sm"
            variant={selectedInnings === '2' ? 'default' : 'ghost'}
            onClick={() => setSelectedInnings('2')}
            className="flex-1 sm:flex-initial min-h-[40px] px-3.5 text-xs font-bold rounded-lg tabular-nums"
          >
            2nd Inn: {inn2Team.shortName || inn2Team.name} ({inn2.runs}/{inn2.wickets})
          </Button>
        </div>
      )}

      {/* Batting Table */}
      <Card className="broadcast-card overflow-hidden">
        <CardHeader className="p-3.5 sm:p-4 border-b border-border/80 bg-muted/35 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm sm:text-base font-bold flex items-center gap-2 font-sans">
            <CircleDot className="w-4 h-4 text-primary shrink-0" />
            <span className="truncate">{innBatTeam.name} — Batting</span>
          </CardTitle>
          <span className="text-xs sm:text-sm font-black tabular-nums text-foreground shrink-0">
            {activeInnings.runs}/{activeInnings.wickets}{' '}
            <span className="font-normal text-muted-foreground">
              ({activeInnings.currentOver}.{activeInnings.currentBall} ov)
            </span>
          </span>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="text-xs font-bold">Batter</TableHead>
                  <TableHead className="text-right text-xs font-bold tabular-nums">R</TableHead>
                  <TableHead className="text-right text-xs font-bold tabular-nums">B</TableHead>
                  <TableHead className="text-right text-xs font-bold tabular-nums">4s</TableHead>
                  <TableHead className="text-right text-xs font-bold tabular-nums">6s</TableHead>
                  <TableHead className="text-right text-xs font-bold tabular-nums">SR</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeInnings.battingOrder.map((playerId) => {
                  const player = (innBatTeam?.players || []).find((p) => p.id === playerId);
                  const stats = activeInnings.batterStats[playerId];
                  if (!player || !stats) return null;

                  const strikeRate =
                    stats.ballsFaced > 0 ? ((stats.runs / stats.ballsFaced) * 100).toFixed(1) : '0.0';
                  const isCurrentInnings = Number(selectedInnings) === match.currentInnings;
                  const isStriker = isCurrentInnings && playerId === activeInnings.currentBatsmanId;
                  const isNonStriker = isCurrentInnings && playerId === activeInnings.nonStrikerBatsmanId;

                  return (
                    <TableRow
                      key={playerId}
                      className={cn(isStriker && 'bg-primary/10', isNonStriker && 'bg-muted/25')}
                    >
                      <TableCell className="py-2.5 pr-2">
                        <div className="font-semibold text-xs sm:text-sm text-foreground flex items-center gap-1">
                          <span className="truncate max-w-[140px] sm:max-w-none">{player.name}</span>
                          {isStriker && <span className="text-primary font-black">*</span>}
                          {isNonStriker && <span className="text-muted-foreground text-[11px]">•</span>}
                        </div>
                        <div className="text-[11px] text-muted-foreground">
                          {stats.isOut
                            ? stats.dismissalDescription || stats.dismissalType || 'out'
                            : 'not out'}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-bold text-xs sm:text-sm tabular-nums">
                        {stats.runs}
                      </TableCell>
                      <TableCell className="text-right text-xs sm:text-sm tabular-nums text-muted-foreground">
                        {stats.ballsFaced}
                      </TableCell>
                      <TableCell className="text-right text-xs sm:text-sm tabular-nums text-muted-foreground">
                        {stats.fours}
                      </TableCell>
                      <TableCell className="text-right text-xs sm:text-sm tabular-nums text-muted-foreground">
                        {stats.sixes}
                      </TableCell>
                      <TableCell className="text-right text-xs sm:text-sm tabular-nums font-mono text-muted-foreground">
                        {strikeRate}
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

          {/* Extras & Total Summary Footer */}
          <div className="px-4 py-2.5 border-t border-border/80 bg-muted/30 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
            <span className="text-muted-foreground">
              Extras: <strong className="text-foreground">{extras.total}</strong>{' '}
              <span className="text-[11px]">(Wd {extras.wides}, Nb {extras.noBalls})</span>
            </span>
            <span className="font-bold text-foreground">
              Total: {activeInnings.runs}/{activeInnings.wickets} in {activeInnings.currentOver}.{activeInnings.currentBall} / {MATCH_CONSTANTS.MAX_OVERS} ov
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Bowling Table */}
      <Card className="broadcast-card overflow-hidden">
        <CardHeader className="p-3.5 sm:p-4 border-b border-border/80 bg-muted/35 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm sm:text-base font-bold flex items-center gap-2 font-sans">
            <User className="w-4 h-4 text-rose-400 shrink-0" />
            <span className="truncate">{innBowlTeam.name} — Bowling</span>
          </CardTitle>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="text-xs font-bold">Bowler</TableHead>
                  <TableHead className="text-right text-xs font-bold tabular-nums">O</TableHead>
                  <TableHead className="text-right text-xs font-bold tabular-nums">R</TableHead>
                  <TableHead className="text-right text-xs font-bold tabular-nums">W</TableHead>
                  <TableHead className="text-right text-xs font-bold tabular-nums">Econ</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Object.entries(activeInnings.bowlerStats).map(([playerId, stats]) => {
                  const player = (innBowlTeam?.players || []).find((p) => p.id === playerId);
                  if (!player) return null;

                  const totalOvers = stats.overs + stats.balls / 6;
                  const economy = totalOvers > 0 ? (stats.runs / totalOvers).toFixed(2) : '0.00';
                  const isCurrentInnings = Number(selectedInnings) === match.currentInnings;
                  const isBowling = isCurrentInnings && playerId === activeInnings.currentBowlerId;

                  return (
                    <TableRow key={playerId} className={isBowling ? 'bg-primary/10' : ''}>
                      <TableCell className="py-2.5 pr-2 font-semibold text-xs sm:text-sm text-foreground">
                        {player.name}
                        {isBowling && <span className="text-primary ml-1 font-black">*</span>}
                      </TableCell>
                      <TableCell className="text-right text-xs sm:text-sm tabular-nums text-muted-foreground">
                        {stats.overs}.{stats.balls}
                      </TableCell>
                      <TableCell className="text-right text-xs sm:text-sm tabular-nums text-muted-foreground">
                        {stats.runs}
                      </TableCell>
                      <TableCell className="text-right font-bold text-xs sm:text-sm tabular-nums text-foreground">
                        {stats.wickets}
                      </TableCell>
                      <TableCell className="text-right text-xs sm:text-sm tabular-nums font-mono text-muted-foreground">
                        {economy}
                      </TableCell>
                    </TableRow>
                  );
                })}
                {Object.keys(activeInnings.bowlerStats).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground text-xs py-6">
                      Yet to bowl
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function LiveMatchInfo({
  match,
  battingTeam,
  bowlingTeam,
  currentInnings,
  team1,
  team2,
  className,
}: LiveMatchInfoProps) {
  return (
    <div className={cn('space-y-4', className)}>
      <PlayerOfMatchBanner match={match} />
      <ActivePlayersGrid
        battingTeam={battingTeam}
        bowlingTeam={bowlingTeam}
        currentInnings={currentInnings}
      />
      <MatchScorecardView match={match} team1={team1} team2={team2} />
    </div>
  );
}

export function LastMatchResult({ match, team1, team2, winnerTeam, className }: LastMatchResultProps) {
  const inn1 = match.innings1;
  const inn2 = match.innings2;
  const inn1Team = inn1 ? (inn1.battingTeamId === team2.id ? team2 : team1) : team1;
  const inn2Team = inn2 ? (inn2.battingTeamId === team1.id ? team1 : team2) : team2;
  const isTie = Boolean(inn1 && inn2 && inn1.runs === inn2.runs);

  return (
    <Card className={cn('broadcast-card overflow-hidden flex flex-col justify-between', className)}>
      <div className="px-4 py-2.5 border-b border-border/80 bg-muted/35 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-muted-foreground">
          <Trophy className="w-3.5 h-3.5 text-primary" />
          <span>Last Match Result</span>
        </div>
        <WhatsAppMatchCardModal match={match} team1={team1} team2={team2} />
      </div>

      <CardContent className="p-4 sm:p-5 space-y-4 flex-1 flex flex-col justify-center">
        <div className="space-y-2.5">
          {/* Innings 1 Team Row */}
          <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-muted/35 border border-border/70">
            <div className="flex items-center gap-2.5 min-w-0">
              <TeamBadge team={inn1Team} size="sm" showName={false} className="shrink-0" />
              <span className="font-bold text-sm sm:text-base text-foreground truncate">
                {inn1Team.name}
              </span>
            </div>
            <div className="text-right tabular-nums shrink-0">
              <span className="font-black text-base sm:text-lg text-foreground">
                {inn1?.runs || 0}/{inn1?.wickets || 0}
              </span>
              <span className="text-xs text-muted-foreground ml-1.5">
                ({inn1?.currentOver || 0}.{inn1?.currentBall || 0} ov)
              </span>
            </div>
          </div>

          {/* Innings 2 Team Row */}
          <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-muted/35 border border-border/70">
            <div className="flex items-center gap-2.5 min-w-0">
              <TeamBadge team={inn2Team} size="sm" showName={false} className="shrink-0" />
              <span className="font-bold text-sm sm:text-base text-foreground truncate">
                {inn2Team.name}
              </span>
            </div>
            <div className="text-right tabular-nums shrink-0">
              <span className="font-black text-base sm:text-lg text-foreground">
                {inn2?.runs || 0}/{inn2?.wickets || 0}
              </span>
              <span className="text-xs text-muted-foreground ml-1.5">
                ({inn2?.currentOver || 0}.{inn2?.currentBall || 0} ov)
              </span>
            </div>
          </div>
        </div>

        {/* Winner Callout */}
        <div className="pt-2 border-t border-border/70 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="font-black text-primary font-display tracking-tight flex items-center gap-1.5">
            <Trophy className="w-4 h-4 shrink-0" />
            {isTie ? 'Match Tied' : winnerTeam ? `${winnerTeam.name} Won` : 'Match Completed'}
          </span>
          {match.playerOfTheMatchName && (
            <span className="text-xs text-muted-foreground font-medium">
              POTM: <strong className="text-foreground">{match.playerOfTheMatchName}</strong>
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
