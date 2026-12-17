import { Over, Ball } from '@/lib/cricketTypes';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { ChevronDown, ListOrdered } from 'lucide-react';
import { useState } from 'react';

interface OverTableProps {
  overs: Over[];
  className?: string;
  embedded?: boolean;
}

export function OverTable({ overs, className, embedded = false }: OverTableProps) {
  const [isOpen, setIsOpen] = useState(true);

  const getBallDisplay = (ball: Ball) => {
    if (ball.isWicket) return 'W';
    if (ball.isWide) return `${ball.runs}Wd`;
    if (ball.isNoBall) return `${ball.runs}Nb`;
    if (ball.runs === 0) return '•';
    return ball.runs.toString();
  };

  const getBallClass = (ball: Ball) => {
    if (ball.isWicket) return 'bg-destructive/15 text-destructive border-destructive/40 font-black';
    if (ball.runs === 4 && !ball.isExtra) return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40 font-bold';
    if (ball.runs === 6 && !ball.isExtra) return 'bg-amber-500/20 text-amber-400 border-amber-500/40 font-black';
    if (ball.isWide || ball.isNoBall) return 'bg-amber-500/15 text-amber-400 border-amber-500/35 font-semibold';
    if (ball.runs < 0) return 'bg-destructive/15 text-destructive border-destructive/40';
    return 'bg-muted/60 text-foreground border-border/80';
  };

  const getOverTotal = (over: Over) => {
    return over.balls.reduce((sum, ball) => sum + ball.runs, 0);
  };

  const tableContent = (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/35 hover:bg-muted/35">
            <TableHead className="w-16 text-xs font-bold">Over</TableHead>
            <TableHead className="text-xs font-bold">Deliveries</TableHead>
            <TableHead className="w-16 text-right text-xs font-bold tabular-nums">Runs</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {overs.map((over, index) => (
            <TableRow key={index}>
              <TableCell className="font-bold text-xs sm:text-sm tabular-nums">
                Ov {over.number}
              </TableCell>
              <TableCell>
                <div className="flex gap-1.5 flex-wrap">
                  {over.balls.map((ball) => (
                    <span
                      key={ball.id}
                      className={cn(
                        'inline-flex items-center justify-center min-w-7 h-7 px-1.5 rounded-lg border text-xs font-mono tabular-nums',
                        getBallClass(ball)
                      )}
                    >
                      {getBallDisplay(ball)}
                    </span>
                  ))}
                  {over.balls.length === 0 && (
                    <span className="text-muted-foreground text-xs">-</span>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-right font-bold text-xs sm:text-sm tabular-nums">
                {getOverTotal(over)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  if (embedded) {
    return (
      <Card className={cn('broadcast-card overflow-hidden', className)}>
        <CardHeader className="p-3.5 sm:p-4 border-b border-border/80 bg-muted/35 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm sm:text-base font-bold flex items-center gap-2 font-sans">
            <ListOrdered className="w-4 h-4 text-primary shrink-0" />
            <span>Over-by-Over Breakdown</span>
          </CardTitle>
          <span className="text-xs text-muted-foreground tabular-nums">
            {overs.length} {overs.length === 1 ? 'over' : 'overs'}
          </span>
        </CardHeader>
        <CardContent className="p-0">{tableContent}</CardContent>
      </Card>
    );
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className={className}>
      <CollapsibleTrigger className="flex items-center gap-2 w-full p-2.5 md:p-3 bg-card hover:bg-muted/50 border border-border rounded-t-xl transition-colors">
        <ChevronDown className={cn('w-4 h-4 md:w-5 md:h-5 transition-transform', isOpen && 'rotate-180')} />
        <span className="font-semibold text-sm md:text-base">Over-by-Over Breakdown</span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="border border-t-0 border-border rounded-b-xl overflow-hidden bg-card">
          {tableContent}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
