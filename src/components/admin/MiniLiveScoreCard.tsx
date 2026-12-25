import { useState, useEffect } from 'react';
import { Team, Innings, Ball } from '@/lib/cricketTypes';
import { MATCH_CONSTANTS } from '@/lib/matchConstants';
import { cn } from '@/lib/utils';
import { ArrowLeftRight, ArrowUp, ChevronDown, ChevronUp, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MiniLiveScoreCardProps {
  battingTeam: Team;
  currentInnings: Innings;
  inningsNumber: 1 | 2;
  target: number | null;
  runsNeeded: number | null;
  maxWickets: number;
}

const SIDE_STORAGE_KEY = 'kapl_scorer_minicard_side';

function getBallLabel(ball: Ball): string {
  if (ball.isWicket) return 'W';
  if (ball.isWide) return `${ball.runs}Wd`;
  if (ball.isNoBall) return `${ball.runs}Nb`;
  return ball.runs.toString();
}

function getBallPillClass(ball: Ball): string {
  if (ball.isWicket) return 'bg-destructive text-destructive-foreground border border-destructive';
  if (ball.runs === 4) return 'bg-cricket-four text-white border border-cricket-four';
  if (ball.runs === 6) return 'bg-cricket-six text-black border border-cricket-six';
  if (ball.isWide || ball.isNoBall) return 'bg-cricket-extra text-black border border-cricket-extra';
  if (ball.runs < 0) return 'bg-destructive/80 text-destructive-foreground border border-destructive';
  return 'bg-muted text-foreground border border-border';
}

export function MiniLiveScoreCard({
  battingTeam,
  currentInnings,
  inningsNumber,
  target,
  runsNeeded,
  maxWickets,
}: MiniLiveScoreCardProps) {
  const [side, setSide] = useState<'right' | 'left'>(() => {
    if (typeof window === 'undefined') return 'right';
    try {
      const saved = localStorage.getItem(SIDE_STORAGE_KEY);
      return saved === 'left' ? 'left' : 'right';
    } catch {
      return 'right';
    }
  });
  const [isMinimized, setIsMinimized] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => {
      setIsScrolled(window.scrollY > 75);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleSide = () => {
    setSide((prev) => {
      const next = prev === 'right' ? 'left' : 'right';
      try {
        localStorage.setItem(SIDE_STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const ballsBowled = currentInnings.currentOver * 6 + currentInnings.currentBall;
  const oversDecimal = ballsBowled / 6;
  const scoredRuns = Math.max(0, currentInnings.runs - (currentInnings.carryoverRuns || 0));
  const crr = oversDecimal > 0 ? (scoredRuns / oversDecimal).toFixed(2) : '0.00';
  const ballsRemaining = Math.max(0, MATCH_CONSTANTS.MAX_OVERS * 6 - ballsBowled);

  const oversList = currentInnings.overs || [];
  const activeOver = oversList.length > 0 ? oversList[oversList.length - 1] : null;
  const prevOver = oversList.length > 1 ? oversList[oversList.length - 2] : null;
  const activeBalls = activeOver?.balls || [];
  const activeOverRuns = activeBalls.reduce((sum, b) => sum + b.runs, 0);
  const legalBallsInActiveOver = activeBalls.filter((b) => !b.isWide && !b.isNoBall).length;
  const remainingSlots = Math.max(0, 6 - legalBallsInActiveOver);

  const sideClass = side === 'right' ? 'right-3 md:right-4' : 'left-3 md:left-4';

  const topOrBottomClass = isScrolled
    ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-auto md:top-16'
    : 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-auto md:top-[132px]';

  return (
    <aside
      aria-label="Live score mini card"
      className={cn(
        'fixed z-40 transition-[top] duration-200 max-w-[calc(100vw-1.5rem)]',
        sideClass,
        topOrBottomClass,
        isMinimized ? 'w-[210px] sm:w-[230px]' : 'w-[248px] sm:w-[288px]'
      )}
    >
      <div className="rounded-2xl border-2 border-border/90 bg-card/95 backdrop-blur-md shadow-2xl text-card-foreground overflow-hidden">
        {/* Top strip: team + side/minimize controls */}
        <div className="flex items-center justify-between gap-1.5 px-3 py-2 bg-muted/70 border-b border-border/80">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 min-w-0 text-left hover:text-primary transition-colors"
            title="Scroll to top scorecard"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-xs sm:text-sm font-extrabold truncate">
              {battingTeam.shortName || battingTeam.name}
            </span>
            <span className="text-[11px] font-bold text-muted-foreground shrink-0">
              Inn {inningsNumber}
            </span>
          </button>

          <div className="flex items-center gap-0.5 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleSide}
              className="h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground touch-manipulation"
              aria-label={side === 'right' ? 'Move mini card to left' : 'Move mini card to right'}
              title={side === 'right' ? 'Move to Left' : 'Move to Right'}
            >
              <ArrowLeftRight className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setIsMinimized((prev) => !prev)}
              className="h-7 w-7 rounded-lg text-muted-foreground hover:text-foreground touch-manipulation"
              aria-label={isMinimized ? 'Expand mini score card' : 'Minimize mini score card'}
              title={isMinimized ? 'Expand' : 'Minimize'}
            >
              {isMinimized ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Score + Overs.Ball body */}
        <div className="px-3.5 py-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <div className="text-3xl sm:text-4xl font-black tracking-tight tabular-nums leading-none">
              {currentInnings.runs}
              <span className="text-xl sm:text-2xl font-bold text-muted-foreground">
                /{currentInnings.wickets}
              </span>
            </div>
            <div className="text-right leading-tight">
              <div className="text-base sm:text-lg font-black tabular-nums text-primary">
                {currentInnings.currentOver}.{currentInnings.currentBall}
                <span className="text-xs sm:text-sm font-semibold text-muted-foreground">
                  /{MATCH_CONSTANTS.MAX_OVERS} ov
                </span>
              </div>
            </div>
          </div>

          {!isMinimized && (
            <div className="mt-2.5 pt-2 border-t border-border/70 space-y-2">
              {/* Target / CRR row */}
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                {inningsNumber === 2 && target !== null && runsNeeded !== null ? (
                  <span className="font-bold text-foreground truncate">
                    {runsNeeded <= 0
                      ? 'Target reached!'
                      : `Need ${runsNeeded} off ${ballsRemaining}b`}
                  </span>
                ) : (
                  <span className="font-semibold">CRR: {crr}</span>
                )}
                <span className="shrink-0 font-semibold">{maxWickets} wkts max</span>
              </div>
              {(currentInnings.carryoverRuns || 0) > 0 && (
                <div className="text-[11px] font-bold text-primary">
                  Incl. +{currentInnings.carryoverRuns} carryover lead
                </div>
              )}

              {/* Current Over Ball-by-Ball */}
              <div className="rounded-xl bg-muted/50 border border-border/70 p-2 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="uppercase tracking-wider text-muted-foreground">
                    Over {activeOver?.number || currentInnings.currentOver + 1} Balls
                  </span>
                  <span className="text-foreground tabular-nums">
                    {activeOverRuns} run{activeOverRuns === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {activeBalls.map((ball, idx) => (
                    <span
                      key={ball.id || idx}
                      className={cn(
                        'inline-flex items-center justify-center min-w-[1.75rem] h-7 sm:min-w-[2rem] sm:h-8 px-1 rounded-full text-xs font-black tabular-nums shadow-xs',
                        getBallPillClass(ball)
                      )}
                    >
                      {getBallLabel(ball)}
                    </span>
                  ))}
                  {Array.from({ length: remainingSlots }).map((_, idx) => (
                    <span
                      key={`slot-${idx}`}
                      className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-dashed border-muted-foreground/40 text-[10px] text-muted-foreground/60"
                    >
                      •
                    </span>
                  ))}
                </div>

                {activeBalls.length === 0 && prevOver && prevOver.balls.length > 0 && (
                  <div className="text-[10px] text-muted-foreground truncate pt-0.5">
                    Prev Ov {prevOver.number}: {prevOver.balls.map(getBallLabel).join(' · ')} (
                    {prevOver.balls.reduce((s, b) => s + b.runs, 0)}r)
                  </div>
                )}
              </div>

              {currentInnings.isFreeHit && (
                <div className="flex items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-2 py-1 text-xs font-black text-black uppercase tracking-wider">
                  <Zap className="w-3.5 h-3.5" />
                  Free Hit Next Ball
                </div>
              )}

              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="w-full flex items-center justify-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-primary pt-0.5 transition-colors"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                Back to Top Scorecard
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
