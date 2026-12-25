import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Match, Innings, Team, MatchFixture } from '@/lib/cricketTypes';
import { MATCH_CONSTANTS, getMaxWicketsForPlayingCount } from '@/lib/matchConstants';
import { getStoredFixtures, fetchTournamentFixtures } from '@/lib/fixturesData';
import { getScoredRuns } from '@/lib/matchAnalytics';
import { useTournamentHonors } from '@/hooks/useTournamentHonors';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Award, Calendar, Clock, Flame, TrendingUp, ArrowRight } from 'lucide-react';

interface LiveMatchPulseCardProps {
  match: Match;
  currentInnings: Innings;
  activeTournamentId: string;
  getTeam: (id: string) => Team | undefined;
  onOpenSchedule: () => void;
  actionLabel?: string;
}

export function LiveMatchPulseCard({
  match,
  currentInnings,
  activeTournamentId,
  getTeam,
  onOpenSchedule,
  actionLabel = 'View Full Schedule & Leaders',
}: LiveMatchPulseCardProps) {
  const honors = useTournamentHonors(activeTournamentId);
  const [nextFixture, setNextFixture] = useState<MatchFixture | null>(null);

  useEffect(() => {
    const findNext = (list: MatchFixture[]) => {
      return (
        list.find(
          (f) =>
            f.status === 'scheduled' &&
            f.id !== (match as any).fixtureId &&
            !(
              (f.team1Id === match.team1Id && f.team2Id === match.team2Id) ||
              (f.team1Id === match.team2Id && f.team2Id === match.team1Id)
            )
        ) || null
      );
    };

    setNextFixture(findNext(getStoredFixtures(activeTournamentId)));
    fetchTournamentFixtures(activeTournamentId).then((dbList) => {
      setNextFixture(findNext(dbList));
    });
  }, [activeTournamentId, match]);

  // Calculate match stats
  const totalBalls = currentInnings.overs.reduce(
    (acc, over) => acc + over.balls.filter((b) => !b.isWide && !b.isNoBall).length,
    0
  ) || currentInnings.currentOver * 6 + currentInnings.currentBall;

  const totalMatchBalls = MATCH_CONSTANTS.MAX_OVERS * 6;
  const ballsRemaining = Math.max(0, totalMatchBalls - totalBalls);
  const scoredRuns = getScoredRuns(currentInnings);
  const crr = totalBalls > 0 ? ((scoredRuns / totalBalls) * 6).toFixed(2) : '0.00';

  const isSecond = match.currentInnings === 2 && match.innings1;
  const target = isSecond ? match.innings1!.runs + 1 : null;
  const needed = target !== null ? Math.max(0, target - currentInnings.runs) : null;
  const rrr =
    needed !== null && needed > 0 && ballsRemaining > 0
      ? ((needed / ballsRemaining) * 6).toFixed(2)
      : null;

  const maxWickets = getMaxWicketsForPlayingCount(
    match.playingPlayers?.[currentInnings.battingTeamId]?.length
  );
  const wicketsLeft = Math.max(0, maxWickets - currentInnings.wickets);

  let foursCount = 0;
  let sixesCount = 0;
  currentInnings.overs.forEach((over) => {
    over.balls.forEach((ball) => {
      if (!ball.isExtra && ball.runs === 4) foursCount += 1;
      if (!ball.isExtra && ball.runs === 6) sixesCount += 1;
    });
  });

  const projectedScore = Math.round(
    (currentInnings.carryoverRuns || 0) +
      (totalBalls > 0 ? (scoredRuns / totalBalls) * 6 : 0) * MATCH_CONSTANTS.MAX_OVERS
  );

  return (
    <div className="space-y-4">
      {/* Match Pulse Grid */}
      <Card className="broadcast-card">
        <CardContent className="p-3.5 sm:p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-border/70">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-foreground">
              <TrendingUp className="w-3.5 h-3.5 text-primary" />
              Match Pulse
            </span>
            <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
              {ballsRemaining} balls left
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 tabular-nums">
            <div className="broadcast-subpanel p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Current RR</div>
              <div className="text-lg font-black text-foreground">{crr}</div>
            </div>

            {isSecond ? (
              <div className="broadcast-subpanel p-2.5">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Required RR</div>
                <div className="text-lg font-black text-primary">{rrr || '0.00'}</div>
              </div>
            ) : (
              <div className="broadcast-subpanel p-2.5">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Projected</div>
                <div className="text-lg font-black text-primary">{projectedScore}</div>
              </div>
            )}

            <div className="broadcast-subpanel p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Wkts in Hand</div>
              <div className="text-lg font-black text-foreground">{wicketsLeft}</div>
            </div>

            <div className="broadcast-subpanel p-2.5">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Boundaries</div>
              <div className="text-sm font-black text-foreground mt-0.5 flex items-center gap-2">
                <span className="text-emerald-400">{foursCount}×4</span>
                <span className="text-muted-foreground">·</span>
                <span className="text-amber-400">{sixesCount}×6</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tournament Snapshot: Cap Leaders & Next Match */}
      {(honors.orangeCap || honors.purpleCap || nextFixture) && (
        <Card className="broadcast-card">
          <CardContent className="p-3.5 sm:p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-border/70">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-foreground">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                Tournament Pulse
              </span>
            </div>

            {(honors.orangeCap || honors.purpleCap) && (
              <div className="space-y-2">
                {honors.orangeCap && (
                  <Link
                    to={`/players/${honors.orangeCap.playerId}`}
                    className="flex items-center justify-between gap-2 p-2 rounded-xl bg-muted/40 border border-border/70 hover:border-primary/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 block">
                        Orange Cap
                      </span>
                      <span className="text-xs font-bold text-foreground truncate block">
                        {honors.orangeCap.name}
                      </span>
                    </div>
                    <span className="text-xs font-black tabular-nums text-foreground shrink-0">
                      {honors.orangeCap.primaryStat} runs
                    </span>
                  </Link>
                )}

                {honors.purpleCap && (
                  <Link
                    to={`/players/${honors.purpleCap.playerId}`}
                    className="flex items-center justify-between gap-2 p-2 rounded-xl bg-muted/40 border border-border/70 hover:border-primary/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 block">
                        Purple Cap
                      </span>
                      <span className="text-xs font-bold text-foreground truncate block">
                        {honors.purpleCap.name}
                      </span>
                    </div>
                    <span className="text-xs font-black tabular-nums text-foreground shrink-0">
                      {honors.purpleCap.primaryStat} wkts
                    </span>
                  </Link>
                )}
              </div>
            )}

            {nextFixture && (
              <div className="pt-2 border-t border-border/70 space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                  <Calendar className="w-3 h-3 text-primary" />
                  <span>Up Next</span>
                </div>
                <div className="text-xs font-bold text-foreground truncate">
                  {getTeam(nextFixture.team1Id)?.shortName || getTeam(nextFixture.team1Id)?.name || nextFixture.team1Id}
                  {' vs '}
                  {getTeam(nextFixture.team2Id)?.shortName || getTeam(nextFixture.team2Id)?.name || nextFixture.team2Id}
                </div>
                {(nextFixture.scheduledDate || nextFixture.scheduledTime) && (
                  <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Clock className="w-3 h-3 shrink-0" />
                    <span>
                      {nextFixture.scheduledDate}
                      {nextFixture.scheduledTime ? ` • ${nextFixture.scheduledTime}` : ''}
                    </span>
                  </div>
                )}
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenSchedule}
              className="w-full min-h-[40px] justify-between text-xs font-bold rounded-xl border-border hover:bg-muted"
            >
              <span className="flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-primary" />
                {actionLabel}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
