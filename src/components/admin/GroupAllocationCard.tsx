import { useState } from 'react';
import { Team } from '@/lib/cricketTypes';
import { TeamBadge } from '@/components/cricket/TeamBadge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react';
import { toast } from 'sonner';

interface GroupAllocationCardProps {
  teams: Team[];
  tournamentName?: string;
  onMoveTeam: (teamId: string, newGroup: 'A' | 'B') => Promise<void> | void;
}

export function GroupAllocationCard({
  teams,
  tournamentName,
  onMoveTeam,
}: GroupAllocationCardProps) {
  const [movingTeamId, setMovingTeamId] = useState<string | null>(null);

  const groupATeams = teams.filter((t) => t.group === 'A');
  const groupBTeams = teams.filter((t) => t.group === 'B');

  const handleMove = async (team: Team, targetGroup: 'A' | 'B') => {
    if (team.group === targetGroup) return;
    setMovingTeamId(team.id);
    try {
      await onMoveTeam(team.id, targetGroup);
      toast.success(`Moved ${team.name} to Group ${targetGroup}`);
    } catch {
      toast.error(`Failed to move ${team.name}`);
    } finally {
      setMovingTeamId(null);
    }
  };

  const renderGroupColumn = (group: 'A' | 'B', groupTeams: Team[]) => {
    const targetGroup: 'A' | 'B' = group === 'A' ? 'B' : 'A';
    return (
      <div className="rounded-xl border border-border bg-muted/25 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-border/70">
          <span className="text-sm font-bold text-foreground">Group {group}</span>
          <Badge variant="outline" className="text-[11px] font-semibold">
            {groupTeams.length} {groupTeams.length === 1 ? 'team' : 'teams'}
          </Badge>
        </div>

        {groupTeams.length === 0 ? (
          <p className="text-xs text-muted-foreground py-4 text-center">
            No teams in Group {group}
          </p>
        ) : (
          <div className="space-y-2">
            {groupTeams.map((team) => (
              <div
                key={team.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-card px-3 py-2"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <TeamBadge team={team} size="sm" showName={false} className="shrink-0" />
                  <span className="text-sm font-semibold text-foreground truncate">
                    {team.name}
                  </span>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={movingTeamId === team.id}
                  onClick={() => handleMove(team, targetGroup)}
                  className="h-8 text-xs font-semibold gap-1 shrink-0"
                  title={`Move ${team.name} to Group ${targetGroup}`}
                >
                  {group === 'B' && <ArrowLeft className="w-3.5 h-3.5" />}
                  <span>Grp {targetGroup}</span>
                  {group === 'A' && <ArrowRight className="w-3.5 h-3.5" />}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-3">
        <CardTitle className="text-base sm:text-lg flex items-center gap-2 font-sans">
          <LayoutGrid className="w-4 h-4 text-primary shrink-0" />
          Group Standings Allocation
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">
          Assign teams to Group A or Group B for {tournamentName || 'this tournament'}. Changes immediately update the Points Table and Knockout Qualifiers.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderGroupColumn('A', groupATeams)}
        {renderGroupColumn('B', groupBTeams)}
      </CardContent>
    </Card>
  );
}
