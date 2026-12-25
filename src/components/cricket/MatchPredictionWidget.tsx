import { Team, Match } from '@/lib/cricketTypes';
import { Card, CardContent } from '@/components/ui/card';
import { MATCH_CONSTANTS, getMaxWicketsForPlayingCount } from '@/lib/matchConstants';
import { cn } from '@/lib/utils';
import { TrendingUp } from 'lucide-react';

interface MatchPredictionWidgetProps {
  match: Match;
  team1: Team;
  team2: Team;
  className?: string;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function computeWinProbabilities(match: Match, team1: Team, team2: Team): { team1Pct: number; team2Pct: number } {
  if (match.status === 'completed') {
    if (match.winner === team1.id) return { team1Pct: 100, team2Pct: 0 };
    if (match.winner === team2.id) return { team1Pct: 0, team2Pct: 100 };
    return { team1Pct: 50, team2Pct: 50 };
  }

  if (match.status === 'super_over' && match.superOver) {
    const so1 = match.superOver.innings1;
    const so2 = match.superOver.innings2;
    if (match.superOver.currentInnings === 2 && so1 && so2) {
      const target = so1.runs + 1;
      const needed = target - so2.runs;
      if (needed <= 0) return { team1Pct: 0, team2Pct: 100 };
      const ballsLeft = Math.max(0, 6 - so2.currentBall);
      const wktsLeft = Math.max(0, MATCH_CONSTANTS.SUPER_OVER_WICKETS - so2.wickets);
      if (ballsLeft === 0 || wktsLeft === 0) {
        if (so2.runs < so1.runs) return { team1Pct: 100, team2Pct: 0 };
        return { team1Pct: 50, team2Pct: 50 };
      }
      const reqPerBall = needed / ballsLeft;
      const team2Prob = Math.round(clamp(62 - (reqPerBall - 1.5) * 22 - (2 - wktsLeft) * 14, 8, 92));
      return { team1Pct: 100 - team2Prob, team2Pct: team2Prob };
    }
    return { team1Pct: 50, team2Pct: 50 };
  }

  const inn1 = match.innings1;
  const inn2 = match.innings2;
  const totalMatchBalls = MATCH_CONSTANTS.MAX_OVERS * 6;

  // 2nd innings chase calculation
  if (match.currentInnings === 2 && inn1 && inn2) {
    const chasingTeamId = inn2.battingTeamId;
    const defendingTeamId = inn1.battingTeamId;
    const target = inn1.runs + 1;
    const runsNeeded = target - inn2.runs;
    const ballsBowled = inn2.currentOver * 6 + inn2.currentBall;
    const ballsLeft = Math.max(0, totalMatchBalls - ballsBowled);
    const maxWkts = getMaxWicketsForPlayingCount(match.playingPlayers?.[chasingTeamId]?.length);
    const wktsLeft = Math.max(0, maxWkts - inn2.wickets);

    let chasingPct = 50;
    if (runsNeeded <= 0) {
      chasingPct = 100;
    } else if (ballsLeft === 0 || wktsLeft === 0) {
      chasingPct = inn2.runs === inn1.runs ? 50 : 0;
    } else {
      const rrr = (runsNeeded / ballsLeft) * 6;
      const parRpo = Math.max(6, inn1.runs / MATCH_CONSTANTS.MAX_OVERS);
      const rpoEdge = (parRpo - rrr) * 6.5;
      const wktEdge = (wktsLeft / Math.max(1, maxWkts) - 0.5) * 24;
      chasingPct = Math.round(clamp(50 + rpoEdge + wktEdge, 5, 95));
    }

    const defendingPct = 100 - chasingPct;
    if (chasingTeamId === team1.id || defendingTeamId === team2.id) {
      return { team1Pct: chasingPct, team2Pct: defendingPct };
    }
    return { team1Pct: defendingPct, team2Pct: chasingPct };
  }

  // 1st innings projection calculation
  if (inn1) {
    const batTeamId = inn1.battingTeamId;
    const ballsBowled = inn1.currentOver * 6 + inn1.currentBall;
    if (ballsBowled === 0 && inn1.runs === 0 && inn1.wickets === 0) {
      return { team1Pct: 50, team2Pct: 50 };
    }

    const ballsLeft = Math.max(0, totalMatchBalls - ballsBowled);
    const maxWkts = getMaxWicketsForPlayingCount(match.playingPlayers?.[batTeamId]?.length);
    const wktsLeft = Math.max(0, maxWkts - inn1.wickets);
    const parTotal = MATCH_CONSTANTS.MAX_OVERS * 8; // 64 runs par in 8 overs
    const inn1Scored = Math.max(0, inn1.runs - (inn1.carryoverRuns || 0));
    const crrPerBall = ballsBowled > 0 ? inn1Scored / ballsBowled : 8 / 6;
    const wktFactor = 0.65 + 0.35 * (wktsLeft / Math.max(1, maxWkts));
    const projectedScore = inn1.runs + crrPerBall * ballsLeft * wktFactor;
    const battingPct = Math.round(clamp(50 + (projectedScore - parTotal) * 1.15 - inn1.wickets * 2, 10, 90));
    const bowlingPct = 100 - battingPct;

    if (batTeamId === team1.id) {
      return { team1Pct: battingPct, team2Pct: bowlingPct };
    }
    return { team1Pct: bowlingPct, team2Pct: battingPct };
  }

  return { team1Pct: 50, team2Pct: 50 };
}

export function MatchPredictionWidget({ match, team1, team2, className }: MatchPredictionWidgetProps) {
  const { team1Pct, team2Pct } = computeWinProbabilities(match, team1, team2);

  const leaderText =
    team1Pct === team2Pct
      ? 'Even contest'
      : team1Pct > team2Pct
      ? `${team1.shortName || team1.name} favored`
      : `${team2.shortName || team2.name} favored`;

  return (
    <Card className={cn('broadcast-card overflow-hidden', className)}>
      <CardContent className="p-3.5 sm:p-4">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <span className="p-1 rounded-md bg-amber-500/15 text-amber-400">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs font-black uppercase tracking-wider text-foreground">
              Winner Prediction
            </span>
          </div>

          <span className="text-[11px] text-muted-foreground font-medium">
            {leaderText}
          </span>
        </div>

        {/* Team Win Probabilities (Read-only) */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="flex items-center justify-between p-2.5 rounded-xl border border-border/80 bg-muted/40">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{
                  backgroundColor: team1.primaryColor
                    ? `hsl(${team1.primaryColor})`
                    : '#3b82f6',
                }}
              />
              <span className="font-bold text-xs truncate text-foreground">
                {team1.shortName || team1.name}
              </span>
            </div>
            <span className="text-xs font-black font-mono tabular-nums text-primary ml-2 shrink-0">
              {team1Pct}%
            </span>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-xl border border-border/80 bg-muted/40">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{
                  backgroundColor: team2.primaryColor
                    ? `hsl(${team2.primaryColor})`
                    : '#10b981',
                }}
              />
              <span className="font-bold text-xs truncate text-foreground">
                {team2.shortName || team2.name}
              </span>
            </div>
            <span className="text-xs font-black font-mono tabular-nums text-emerald-400 ml-2 shrink-0">
              {team2Pct}%
            </span>
          </div>
        </div>

        {/* Dynamic Percentage Bar */}
        <div className="space-y-1.5">
          <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden flex border border-border/50">
            <div
              className="h-full bg-primary transition-all duration-500 ease-out"
              style={{ width: `${team1Pct}%` }}
            />
            <div
              className="h-full bg-emerald-600 transition-all duration-500 ease-out"
              style={{ width: `${team2Pct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-bold tabular-nums">
            <span className="text-primary font-mono">{team1Pct}%</span>
            <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
              Live Win Probability
            </span>
            <span className="text-emerald-400 font-mono">{team2Pct}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
