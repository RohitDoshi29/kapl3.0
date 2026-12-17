import { useState, useEffect } from 'react';
import { Team, Innings } from '@/lib/cricketTypes';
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
  const crr = oversDecimal > 0 ? (currentInnings.runs / oversDecimal).toFixed(2) : '0.00';
  const ballsRemaining = Math.max(0, MATCH_CONSTANTS.MAX_OVERS * 6 - ballsBowled);

  const sideClass = side === 'right'
    ? 'right-3'
    : 'left-3';

  const topOrBottomClass = isScrolled
    ? 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-auto md:top-16'
    : 'bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-auto md:top-[132px]';

  return (
    <aside
      aria-label="Live score mini card"
      className={cn(
        'fixed z-40 transition-[top] duration-200',
        sideClass,
        topOrBottomClass,
        isMinimized ? 'w-auto' : 'w-[172px] sm:w-[178px]'
      )}
    >
      <div className="rounded-2xl border border-border bg-card/95 backdrop-blur-md shadow-xl text-card-foreground overflow-hidden">
        {/* Top strip: team + side/minimize controls */}
        <div className="flex items-center justify-between gap-1 px-2.5 py-1.5 bg-muted/60 border-b border-border/70">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-1.5 min-w-0 text-left hover:text-primary transition-colors"
            title="Scroll to top scorecard"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-[11px] font-bold truncate">
              {battingTeam.shortName || battingTeam.name}
            </span>
            <span className="text-[10px] font-semibold text-muted-foreground shrink-0">
              I{inningsNumber}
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
              <ArrowLeftRight className="w-3.5 h-3.5" />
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
              {isMinimized ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </Button>
          </div>
        </div>

        {/* Score + Overs.Ball body */}
        <div className="px-3 py-2">
          <div className="flex items-baseline justify-between gap-2">
            <div className="text-2xl font-black tracking-tight tabular-nums leading-none">
              {currentInnings.runs}
              <span className="text-base font-bold text-muted-foreground">
                /{currentInnings.wickets}
              </span>
            </div>
            <div className="text-right leading-tight">
              <div className="text-sm font-extrabold tabular-nums text-primary">
                {currentInnings.currentOver}.{currentInnings.currentBall}
                <span className="text-[11px] font-semibold text-muted-foreground">
                  /{MATCH_CONSTANTS.MAX_OVERS} ov
                </span>
              </div>
            </div>
          </div>

          {!isMinimized && (
            <div className="mt-1.5 pt-1.5 border-t border-border/60 space-y-1 text-[11px]">
              <div className="flex items-center justify-between gap-2 text-muted-foreground">
                {inningsNumber === 2 && target !== null && runsNeeded !== null ? (
                  <span className="font-semibold text-foreground truncate">
                    {runsNeeded <= 0
                      ? 'Target reached'
                      : `Need ${runsNeeded} (${ballsRemaining}b)`}
                  </span>
                ) : (
                  <span className="font-medium">CRR: {crr}</span>
                )}
                <span className="shrink-0 font-medium">{maxWickets}w max</span>
              </div>

              {currentInnings.isFreeHit && (
                <div className="flex items-center justify-center gap-1 rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-black uppercase tracking-wider">
                  <Zap className="w-3 h-3" />
                  Free Hit
                </div>
              )}

              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="w-full flex items-center justify-center gap-1 text-[10px] font-semibold text-muted-foreground hover:text-primary pt-0.5 transition-colors"
              >
                <ArrowUp className="w-3 h-3" />
                Top Scorecard
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
