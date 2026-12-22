import { Link } from 'react-router-dom';
import { Match, Team, MATCH_TYPE_LABELS } from '@/lib/cricketTypes';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { History, Trophy, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { exportMatchToExcel } from '@/lib/exportMatchToExcel';
import { toast } from 'sonner';

interface MatchHistoryProps {
  matchHistory: Match[];
  getTeam: (id: string) => Team | undefined;
  className?: string;
  limit?: number;
}

export function MatchHistory({ matchHistory, getTeam, className, limit = 10 }: MatchHistoryProps) {
  const completedMatches = matchHistory
    .filter(m => m.status === 'completed')
    .slice(-limit)
    .reverse();

  if (completedMatches.length === 0) {
    return null;
  }

  return (
    <Card className={cn('broadcast-card overflow-hidden', className)}>
      <CardHeader className="p-3.5 sm:p-4 border-b border-border/80 bg-muted/35 flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-sm sm:text-base font-bold font-sans">
          <History className="w-4 h-4 text-primary shrink-0" />
          Recent Matches
        </CardTitle>
        <Link to="/matches?status=completed" className="text-xs font-semibold text-primary hover:underline">
          View All
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-xs">Match</TableHead>
                <TableHead className="text-center text-xs">Score</TableHead>
                <TableHead className="text-center text-xs">Winner</TableHead>
                <TableHead className="text-center text-xs">Excel</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {completedMatches.map((m) => {
                const t1 = getTeam(m.team1Id);
                const t2 = getTeam(m.team2Id);
                const winnerTeam = m.winner ? getTeam(m.winner) : null;
                const isTie = m.innings1?.runs === m.innings2?.runs;
                
                return (
                  <TableRow key={m.id}>
                    <TableCell className="py-2">
                      <Link to={`/match/${m.id}`} className="block space-y-1 group">
                        <div className="font-medium text-xs md:text-sm group-hover:text-primary transition-colors">
                          {t1?.name} vs {t2?.name}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                            {MATCH_TYPE_LABELS[m.matchType]}
                          </Badge>
                          <span className="text-[10px] font-semibold text-primary group-hover:underline">
                            Scorecard
                          </span>
                          {m.playerOfTheMatchName && (
                            <Badge variant="secondary" className="text-[9px] px-1.5 py-0 bg-amber-500/15 text-amber-300 border border-amber-500/30 gap-1 font-semibold">
                              <Trophy className="w-2.5 h-2.5 text-amber-400" />
                              POTM: {m.playerOfTheMatchName}
                            </Badge>
                          )}
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell className="text-center py-2">
                      <div className="space-y-1">
                        <div className="text-xs md:text-sm font-medium">
                          {m.innings1?.runs}/{m.innings1?.wickets}
                        </div>
                        <div className="text-xs md:text-sm text-muted-foreground">
                          {m.innings2?.runs}/{m.innings2?.wickets}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center py-2">
                      {isTie ? (
                        <Badge variant="secondary" className="text-xs">Tie</Badge>
                      ) : winnerTeam ? (
                        <div className="flex items-center justify-center gap-1">
                          <Trophy className="w-3 h-3 text-primary" />
                          <span className="text-xs md:text-sm font-medium text-primary">
                            {winnerTeam.name}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-xs">-</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center py-2">
                      {t1 && t2 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-emerald-500 hover:text-emerald-400"
                          title="Download Match Excel (.xlsx)"
                          onClick={() => {
                            const res = exportMatchToExcel(m, t1, t2);
                            toast.success(`Downloaded ${res.fileName}`);
                          }}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
