import { useState, useMemo } from 'react';
import { Innings, Team, Ball } from '@/lib/cricketTypes';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Radio, Flame, Sparkles, Filter, ChevronDown, ChevronUp, Zap } from 'lucide-react';
import { generateBallCommentary, generateOverSummary } from '@/lib/commentaryGenerator';
import { cn } from '@/lib/utils';

interface LiveCommentaryFeedProps {
  currentInnings: Innings;
  battingTeam: Team;
  bowlingTeam: Team;
  inningsNumber?: 1 | 2;
  isCompletedReplay?: boolean;
  className?: string;
}

interface CommentaryItem {
  id: string;
  type: 'ball' | 'over_end';
  overNumber: number;
  ballNumber?: number;
  ball?: Ball;
  badgeText?: string;
  badgeClass?: string;
  bowlerToBatsman?: string;
  text: string;
  isImportant?: boolean;
}

export function LiveCommentaryFeed({
  currentInnings,
  battingTeam,
  bowlingTeam,
  inningsNumber = 1,
  isCompletedReplay = false,
  className,
}: LiveCommentaryFeedProps) {
  const [filter, setFilter] = useState<'all' | 'boundaries' | 'wickets'>('all');
  const [isExpanded, setIsExpanded] = useState(true);

  // Helper to resolve player names
  const getPlayerName = (team: Team, playerId?: string) => {
    if (!playerId) return 'Player';
    const player = (team?.players || []).find((p) => p.id === playerId);
    return player ? player.name : 'Player';
  };

  // Compile all ball events into commentary items in reverse order
  const commentaryItems = useMemo(() => {
    const items: CommentaryItem[] = [];
    let runningTotalRuns = 0;
    let runningTotalWickets = 0;

    currentInnings.overs.forEach((over) => {
      let overRuns = 0;
      let overWickets = 0;
      let legalBallCount = 0;

      over.balls.forEach((ball, ballIdx) => {
        overRuns += ball.runs;
        runningTotalRuns += ball.runs;
        if (ball.isWicket) {
          overWickets += 1;
          runningTotalWickets += 1;
        }
        if (!ball.isWide && !ball.isNoBall) {
          legalBallCount += 1;
        }

        const ballDisplayNumber = legalBallCount > 0 ? legalBallCount : ballIdx + 1;
        const bowlerName = getPlayerName(bowlingTeam, ball.bowlerId || over.bowlerId || currentInnings.currentBowlerId);
        const batsmanName = getPlayerName(battingTeam, ball.batsmanId || currentInnings.currentBatsmanId);

        let badgeText = ball.runs.toString();
        let badgeClass = 'bg-muted text-foreground border-border';

        if (ball.isWicket) {
          badgeText = 'W';
          badgeClass = 'bg-destructive text-destructive-foreground font-black border-destructive';
        } else if (ball.runs === 6 && !ball.isExtra) {
          badgeText = '6';
          badgeClass = 'bg-amber-500 text-black font-black border-amber-600/40';
        } else if (ball.runs === 4 && !ball.isExtra) {
          badgeText = '4';
          badgeClass = 'bg-emerald-600 text-white font-black border-emerald-700/40';
        } else if (ball.isWide) {
          badgeText = `${ball.runs}Wd`;
          badgeClass = 'bg-amber-500/20 text-amber-400 font-bold border-amber-500/40';
        } else if (ball.isNoBall) {
          badgeText = `${ball.runs}Nb`;
          badgeClass = 'bg-amber-500 text-black font-black border-amber-600/40';
        } else if (ball.runs === 0) {
          badgeText = '•';
          badgeClass = 'bg-muted/70 text-muted-foreground border-border';
        }

        const commentaryText = generateBallCommentary({
          ball,
          overNumber: over.number,
          ballNumber: ballDisplayNumber,
          batsmanName,
          bowlerName,
          battingTeamName: battingTeam.name,
          inningsRuns: runningTotalRuns,
          inningsWickets: runningTotalWickets,
        });

        items.push({
          id: ball.id || `ball-${over.number}-${ballIdx}`,
          type: 'ball',
          overNumber: over.number,
          ballNumber: ballDisplayNumber,
          ball,
          badgeText,
          badgeClass,
          bowlerToBatsman: `${bowlerName} to ${batsmanName}`,
          text: commentaryText,
          isImportant: ball.isWicket || ball.runs === 4 || ball.runs === 6 || ball.isNoBall,
        });
      });

      // If over is completed (6 legal balls), insert over summary
      if (legalBallCount >= 6 && over.balls.length > 0) {
        const bowlerName = getPlayerName(bowlingTeam, over.bowlerId || currentInnings.currentBowlerId);
        items.push({
          id: `over-end-${over.number}`,
          type: 'over_end',
          overNumber: over.number,
          text: generateOverSummary(
            over.number,
            overRuns,
            overWickets,
            runningTotalRuns,
            runningTotalWickets,
            bowlerName,
            battingTeam.name
          ),
          isImportant: true,
        });
      }
    });

    // Reverse items so latest is on top (Cricbuzz style)
    return items.reverse();
  }, [currentInnings, battingTeam, bowlingTeam]);

  // Filtered items
  const filteredItems = useMemo(() => {
    if (filter === 'all') return commentaryItems;
    if (filter === 'boundaries') {
      return commentaryItems.filter(
        (item) => item.type === 'over_end' || (item.ball && (item.ball.runs === 4 || item.ball.runs === 6))
      );
    }
    if (filter === 'wickets') {
      return commentaryItems.filter((item) => item.type === 'over_end' || item.ball?.isWicket);
    }
    return commentaryItems;
  }, [commentaryItems, filter]);

  return (
    <Card className={cn('broadcast-card overflow-hidden', className)}>
      <CardHeader className="p-3.5 sm:p-4 pb-3 border-b border-border/80 bg-muted/35">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Radio className="w-4 h-4 text-amber-400" />
            </div>
            <div className="min-w-0">
              <CardTitle className="text-sm sm:text-base font-bold flex items-center gap-2 font-sans">
                <span className="truncate">
                  {isCompletedReplay ? 'Ball-by-Ball Replay' : 'Ball-by-Ball Commentary'}
                </span>
                <Badge variant="outline" className="text-[10px] uppercase tracking-wider font-bold shrink-0">
                  Inn {inningsNumber}
                </Badge>
              </CardTitle>
              <p className="text-xs text-muted-foreground truncate">
                {battingTeam.shortName || battingTeam.name} vs {bowlingTeam.shortName || bowlingTeam.name}
              </p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-8 w-8 p-0 rounded-lg hover:bg-muted shrink-0"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>

        {/* Filter controls */}
        {isExpanded && (
          <div className="flex items-center gap-2 pt-2.5">
            <span className="text-xs text-muted-foreground font-medium flex items-center gap-1 shrink-0">
              <Filter className="w-3 h-3" /> Filter:
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              <Button
                variant={filter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('all')}
                className="h-8 text-xs px-2.5 rounded-lg"
              >
                All
              </Button>
              <Button
                variant={filter === 'boundaries' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('boundaries')}
                className="h-8 text-xs px-2.5 rounded-lg gap-1"
              >
                <Flame className="w-3 h-3 text-amber-400" />
                4s &amp; 6s
              </Button>
              <Button
                variant={filter === 'wickets' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter('wickets')}
                className="h-8 text-xs px-2.5 rounded-lg gap-1"
              >
                <Zap className="w-3 h-3 text-rose-400" />
                Wickets
              </Button>
            </div>
          </div>
        )}
      </CardHeader>

      {isExpanded && (
        <CardContent className="p-0">
          <div className="max-h-[460px] overflow-y-auto divide-y divide-border/60">
            {filteredItems.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground text-sm px-4">
                <Radio className="w-7 h-7 mx-auto mb-2 opacity-40" />
                No deliveries recorded yet. Commentary updates automatically ball-by-ball.
              </div>
            ) : (
              filteredItems.map((item) => {
                if (item.type === 'over_end') {
                  return (
                    <div
                      key={item.id}
                      className="p-3.5 bg-amber-500/10 border-y border-amber-500/20 flex items-center gap-3 text-xs sm:text-sm font-semibold text-amber-400"
                    >
                      <span className="shrink-0 px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30 uppercase text-[10px] tracking-wider">
                        End of Over
                      </span>
                      <span className="text-foreground">{item.text}</span>
                    </div>
                  );
                }

                return (
                  <div
                    key={item.id}
                    className={cn(
                      'p-3 sm:p-4 flex items-start gap-3 sm:gap-3.5 transition-colors hover:bg-muted/35',
                      item.isImportant && 'bg-muted/20'
                    )}
                  >
                    {/* Ball outcome badge */}
                    <div className="shrink-0 flex flex-col items-center gap-1">
                      <div
                        className={cn(
                          'w-9 h-9 rounded-xl flex items-center justify-center text-xs sm:text-sm border shrink-0 tabular-nums font-mono',
                          item.badgeClass
                        )}
                      >
                        {item.badgeText}
                      </div>
                      <span className="font-mono text-[11px] font-bold text-muted-foreground tabular-nums">
                        {item.overNumber - 1}.{item.ballNumber}
                      </span>
                    </div>

                    {/* Commentary narrative */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold text-foreground truncate">
                          {item.bowlerToBatsman}
                        </span>
                        {item.ball?.isFreeHit && (
                          <Badge variant="outline" className="text-[10px] bg-amber-500/20 text-amber-400 border-amber-500/40 shrink-0">
                            Free Hit
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-normal">
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
}

