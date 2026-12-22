import { Ball, Over } from '@/lib/cricketTypes';
import { cn } from '@/lib/utils';

interface BallTickerProps {
  balls: Ball[];
  overs?: Over[];
  currentOverNumber?: number;
  compact?: boolean;
  className?: string;
}

function getBallDisplay(ball: Ball): string {
  if (ball.isWicket) return 'W';
  if (ball.isWide) return ball.runs > 1 ? `${ball.runs}Wd` : 'Wd';
  if (ball.isNoBall) return ball.runs > 1 ? `${ball.runs}Nb` : 'Nb';
  if (ball.runs === 0) return '•';
  return ball.runs.toString();
}

function getBallStyle(ball: Ball): string {
  if (ball.isWicket) {
    return 'bg-destructive text-destructive-foreground border-destructive font-black';
  }
  if (ball.runs === 6 && !ball.isExtra) {
    return 'bg-amber-500 text-black border-amber-600/40 font-black';
  }
  if (ball.runs === 4 && !ball.isExtra) {
    return 'bg-emerald-600 text-white border-emerald-700/40 font-black';
  }
  if (ball.isWide || ball.isNoBall) {
    return 'bg-amber-500/20 text-amber-400 border-amber-500/45 font-bold';
  }
  if (ball.runs < 0) {
    return 'bg-destructive/80 text-destructive-foreground border-destructive font-bold';
  }
  if (ball.runs === 0) {
    return 'bg-muted/70 text-muted-foreground border-border font-bold';
  }
  return 'bg-card text-foreground border-border font-bold';
}

export function BallTicker({
  balls,
  overs,
  currentOverNumber,
  compact = false,
  className,
}: BallTickerProps) {
  const hasOvers = Boolean(overs && overs.length > 0);
  const latestOver = hasOvers ? overs![overs!.length - 1] : null;
  const prevOver = hasOvers && overs!.length > 1 ? overs![overs!.length - 2] : null;

  // Use the previous completed over right after the 6th ball rotates into a blank over
  const overJustEnded = Boolean(latestOver && latestOver.balls.length === 0 && prevOver && prevOver.balls.length > 0);
  const displayOver = overJustEnded ? prevOver : latestOver;

  const overBalls = displayOver ? displayOver.balls : balls.slice(-6);
  const legalInDisplayOver = overBalls.filter((b) => !b.isWide && !b.isNoBall).length;
  const remainingSlots = displayOver ? Math.max(0, 6 - legalInDisplayOver) : 0;
  const overRuns = overBalls.reduce((sum, b) => sum + b.runs, 0);

  const label = displayOver
    ? overJustEnded
      ? `Over ${displayOver.number} Complete`
      : `This Over • Ov ${displayOver.number}`
    : currentOverNumber
    ? `This Over • Ov ${currentOverNumber}`
    : 'Recent Balls';

  const recentBeforeCurrentCount = Math.max(0, balls.length - overBalls.length);
  const recentPriorBalls = recentBeforeCurrentCount > 0 ? balls.slice(Math.max(0, balls.length - overBalls.length - 4), balls.length - overBalls.length) : [];

  return (
    <div
      className={cn(
        compact
          ? 'px-3.5 py-2 sm:px-5 border-t border-border/80 bg-muted/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2'
          : 'broadcast-card px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5',
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
        <span className="text-[11px] font-black uppercase tracking-wider text-muted-foreground shrink-0">
          {label}
        </span>

        <div className="flex items-center gap-1.5 flex-wrap tabular-nums">
          {overBalls.map((ball) => (
            <span
              key={ball.id}
              className={cn(
                'min-w-8 h-8 px-1.5 rounded-lg border flex items-center justify-center text-xs sm:text-sm font-mono transition-transform',
                getBallStyle(ball)
              )}
            >
              {getBallDisplay(ball)}
            </span>
          ))}

          {/* Remaining legal delivery placeholders for the active over */}
          {Array.from({ length: remainingSlots }).map((_, idx) => (
            <span
              key={`slot-${idx}`}
              aria-hidden="true"
              className="w-8 h-8 rounded-lg border border-dashed border-border/80 bg-muted/20 flex items-center justify-center text-xs text-muted-foreground/40"
            >
              ·
            </span>
          ))}

          {overBalls.length === 0 && remainingSlots === 0 && (
            <span className="text-xs text-muted-foreground">Awaiting first delivery</span>
          )}
        </div>
      </div>

      {/* Right Summary: Over Total + Prior Ball Context (Desktop) */}
      <div className="flex items-center justify-between sm:justify-end gap-3 text-xs shrink-0 pt-1 sm:pt-0 border-t border-border/50 sm:border-t-0">
        {recentPriorBalls.length > 0 && (
          <div className="hidden md:flex items-center gap-1 text-muted-foreground">
            <span className="text-[11px] font-semibold mr-1">Prev:</span>
            {recentPriorBalls.map((ball) => (
              <span
                key={`prev-${ball.id}`}
                className={cn(
                  'min-w-6 h-6 px-1 rounded-md border flex items-center justify-center text-[11px] font-mono opacity-80',
                  getBallStyle(ball)
                )}
              >
                {getBallDisplay(ball)}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1.5 font-semibold tabular-nums ml-auto">
          <span className="text-muted-foreground">Over:</span>
          <span className="px-2 py-0.5 rounded-md bg-muted border border-border/80 text-foreground font-bold font-mono">
            {overRuns} runs
          </span>
        </div>
      </div>
    </div>
  );
}
