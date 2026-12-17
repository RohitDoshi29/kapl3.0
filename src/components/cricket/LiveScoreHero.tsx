import { Team, Innings, Match, MATCH_TYPE_LABELS } from '@/lib/cricketTypes';
import { TeamBadge } from './TeamBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Share2, Target, TrendingUp, Zap } from 'lucide-react';
import { WhatsAppMatchCardModal } from './WhatsAppMatchCardModal';
import { MATCH_CONSTANTS } from '@/lib/matchConstants';

interface LiveScoreHeroProps {
  match: Match;
  battingTeam: Team;
  bowlingTeam: Team;
  currentInnings: Innings;
  team1: Team;
  team2: Team;
}

export function LiveScoreHero({
  match,
  battingTeam,
  bowlingTeam,
  currentInnings,
  team1,
  team2,
}: LiveScoreHeroProps) {
  const isSecondInnings = match.currentInnings === 2;
  const firstInnings = match.innings1;

  // Resolve the actual team that batted 1st instead of assuming team1
  const firstInningsTeam = firstInnings
    ? firstInnings.battingTeamId === team2.id
      ? team2
      : team1
    : team1;

  const target = isSecondInnings && firstInnings ? firstInnings.runs + 1 : null;
  const runsNeeded = target !== null ? target - currentInnings.runs : null;

  // Derive legal balls bowled from overs with fallback to counter fields
  const countedOversBalls = currentInnings.overs.reduce((acc, over) => {
    return acc + over.balls.filter((b) => !b.isWide && !b.isNoBall).length;
  }, 0);
  const counterBalls = currentInnings.currentOver * 6 + currentInnings.currentBall;
  const legalBallsBowled = countedOversBalls > 0 ? countedOversBalls : counterBalls;

  const totalMatchBalls = MATCH_CONSTANTS.MAX_OVERS * 6;
  const remainingBalls = Math.max(0, totalMatchBalls - legalBallsBowled);

  const oversDecimal = legalBallsBowled / 6;
  const crr = oversDecimal > 0 ? (currentInnings.runs / oversDecimal).toFixed(2) : '0.00';
  const projectedScore = Math.round((legalBallsBowled > 0 ? currentInnings.runs / oversDecimal : 0) * MATCH_CONSTANTS.MAX_OVERS);

  const remainingOversDecimal = remainingBalls / 6;
  const rrr =
    runsNeeded !== null && runsNeeded > 0 && remainingOversDecimal > 0
      ? (runsNeeded / remainingOversDecimal).toFixed(2)
      : null;

  const battingAccent = battingTeam.primaryColor || '48 96% 53%';

  return (
    <Card className="broadcast-card relative overflow-hidden">
      {/* Subtle Team-Color Top Broadcast Accent Line */}
      <div
        className="h-1.5 w-full"
        style={{
          background: `linear-gradient(90deg, hsl(${battingAccent}), hsl(${bowlingTeam.primaryColor || '160 84% 39%'}))`,
        }}
      />

      {/* Top Match Meta Strip: Status, Stage & Share */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-5 border-b border-border/80 bg-muted/35">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {match.status === 'super_over' ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-amber-400">
              <Zap className="w-3 h-3" />
              Super Over
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/35 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider text-rose-400">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              Live
            </span>
          )}

          <span className="text-xs sm:text-sm font-bold text-foreground truncate">
            {MATCH_TYPE_LABELS[match.matchType]}
            {match.matchType === 'group' && match.group ? ` • Group ${match.group}` : ''}
          </span>

          <Badge variant="outline" className="text-[10px] font-semibold px-2 py-0">
            Innings {match.currentInnings}
          </Badge>
        </div>

        <WhatsAppMatchCardModal
          match={match}
          team1={team1}
          team2={team2}
          triggerButton={
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 rounded-lg px-2.5 text-xs font-semibold border-border hover:bg-muted"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </Button>
          }
        />
      </div>

      {/* Free Hit Alert Banner (integrated inline inside Hero) */}
      {currentInnings.isFreeHit && (
        <div className="bg-amber-500 text-black px-4 py-2 flex items-center justify-between gap-2 text-xs font-black uppercase tracking-wider border-b border-amber-600/40">
          <span className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 fill-black shrink-0" />
            Free Hit Active
          </span>
          <span className="bg-black/15 px-2 py-0.5 rounded-full text-[10px]">
            Run Out Only
          </span>
        </div>
      )}

      <CardContent className="p-4 sm:p-5 md:p-6 space-y-4">
        {/* Main Matchup & Live Score Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Batting Team */}
          <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
            <TeamBadge
              team={battingTeam}
              size="md"
              showName={false}
              className="shrink-0 sm:hidden"
            />
            <TeamBadge
              team={battingTeam}
              size="lg"
              showName={false}
              className="shrink-0 hidden sm:inline-flex"
            />

            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="inline-block w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: `hsl(${battingAccent})` }}
                />
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Batting Now
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold font-display tracking-tight text-foreground truncate">
                {battingTeam.name}
              </h1>

              <p className="text-xs sm:text-sm text-muted-foreground font-medium truncate">
                vs {bowlingTeam.name}
              </p>
            </div>
          </div>

          {/* Primary Score Display */}
          <div className="flex sm:flex-col items-baseline sm:items-end justify-between gap-3 rounded-xl bg-muted/45 sm:bg-transparent border border-border/70 sm:border-0 px-3.5 py-2.5 sm:p-0 shrink-0">
            <div className="flex items-baseline gap-1 tabular-nums">
              <span className="text-4xl sm:text-5xl md:text-6xl font-black font-display tracking-tight text-foreground leading-none">
                {currentInnings.runs}
              </span>
              <span className="text-2xl sm:text-3xl font-bold text-muted-foreground leading-none">
                /{currentInnings.wickets}
              </span>
            </div>

            <div className="text-right tabular-nums">
              <span className="text-base sm:text-xl font-bold text-foreground">
                {currentInnings.currentOver}.{currentInnings.currentBall}
              </span>
              <span className="text-xs sm:text-sm text-muted-foreground ml-1">
                / {MATCH_CONSTANTS.MAX_OVERS}.0 ov
              </span>
            </div>
          </div>
        </div>

        {/* Integrated Super Over Strip (when active) */}
        {match.superOver && (
          <div className="broadcast-subpanel p-3 sm:p-3.5 border-amber-500/40 bg-amber-500/10">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                ⚡ Super Over Scoreboard
              </span>
              {match.superOver.currentInnings === 2 && match.superOver.innings1 && (
                <span className="text-xs font-bold text-foreground tabular-nums">
                  Target: <span className="text-amber-400">{match.superOver.innings1.runs + 1}</span>
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg bg-card/90 border border-border/70 px-3 py-2">
                <div className="text-xs font-semibold text-muted-foreground truncate">{team1.name}</div>
                <div className="text-xl sm:text-2xl font-black font-display text-foreground tabular-nums mt-0.5">
                  {match.superOver.innings1?.runs || 0}/{match.superOver.innings1?.wickets || 0}
                </div>
                <div className="text-[11px] text-muted-foreground tabular-nums">
                  ({match.superOver.innings1?.currentOver || 0}.{match.superOver.innings1?.currentBall || 0} ov)
                </div>
              </div>
              <div className="rounded-lg bg-card/90 border border-border/70 px-3 py-2">
                <div className="text-xs font-semibold text-muted-foreground truncate">{team2.name}</div>
                <div className="text-xl sm:text-2xl font-black font-display text-foreground tabular-nums mt-0.5">
                  {match.superOver.innings2?.runs || 0}/{match.superOver.innings2?.wickets || 0}
                </div>
                <div className="text-[11px] text-muted-foreground tabular-nums">
                  ({match.superOver.innings2?.currentOver || 0}.{match.superOver.innings2?.currentBall || 0} ov)
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>

      {/* Footer Match Context Strip: 1st Innings Summary / Chase Need / Run Rates */}
      <div className="px-4 py-2.5 sm:px-5 bg-muted/45 border-t border-border/80 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
        {isSecondInnings && firstInnings ? (
          <>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-semibold tabular-nums">
              <span className="text-muted-foreground">
                {firstInningsTeam.shortName || firstInningsTeam.name}:{' '}
                <strong className="text-foreground">
                  {firstInnings.runs}/{firstInnings.wickets}
                </strong>{' '}
                <span className="text-xs">({firstInnings.currentOver}.{firstInnings.currentBall} ov)</span>
              </span>
              <span className="inline-flex items-center gap-1 text-primary font-bold">
                <Target className="w-3.5 h-3.5" />
                Target {target}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 font-semibold tabular-nums ml-auto">
              <span>
                {runsNeeded !== null && runsNeeded <= 0 ? (
                  <span className="text-emerald-400 font-bold">Target Reached!</span>
                ) : (
                  <span className="text-foreground">
                    Need <strong className="text-primary">{runsNeeded}</strong> in{' '}
                    <strong>{remainingBalls}</strong>b
                  </span>
                )}
              </span>
              <span className="text-muted-foreground text-xs">
                CRR <strong className="text-foreground">{crr}</strong>
              </span>
              {rrr && (
                <span className="text-muted-foreground text-xs">
                  RRR <strong className="text-primary">{rrr}</strong>
                </span>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 font-semibold tabular-nums">
              <TrendingUp className="w-4 h-4 text-primary shrink-0" />
              <span className="text-muted-foreground">CRR:</span>
              <span className="font-bold text-foreground">{crr}</span>
            </div>

            <div className="flex items-center gap-2 font-semibold tabular-nums">
              <span className="text-muted-foreground">Projected ({MATCH_CONSTANTS.MAX_OVERS} ov):</span>
              <span className="font-bold text-foreground">{projectedScore}</span>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
