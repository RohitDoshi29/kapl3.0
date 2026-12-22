import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Match, MatchFixture, MATCH_TYPE_LABELS, Player, Team } from '@/lib/cricketTypes';
import { getStoredFixtures, fetchTournamentFixtures } from '@/lib/fixturesData';
import { computeResultText } from '@/lib/matchAnalytics';
import { exportMatchToExcel } from '@/lib/exportMatchToExcel';
import { TeamBadge } from './TeamBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Download, Info, MapPin, Users } from 'lucide-react';
import { toast } from 'sonner';

interface MatchSquadsTabProps {
  match: Match;
  team1: Team;
  team2: Team;
  tournamentName?: string;
}

function getSquadPlayers(match: Match, team: Team): { list: Player[]; isPlayingXI: boolean } {
  const playingIds = match.playingPlayers?.[team.id];
  if (playingIds && playingIds.length > 0) {
    const resolved = playingIds.map((id) => {
      const found = (team.players || []).find((p) => p.id === id);
      return found || { id, name: 'Player', photo: null };
    });
    return { list: resolved, isPlayingXI: true };
  }
  return { list: team.players || [], isPlayingXI: false };
}

export function MatchSquadsTab({ match, team1, team2, tournamentName }: MatchSquadsTabProps) {
  const [linkedFixture, setLinkedFixture] = useState<MatchFixture | null>(null);

  useEffect(() => {
    const tId = match.tournamentId || team1.tournamentId || 'kapl-3-mens';
    const matchFixture = (list: MatchFixture[]) =>
      list.find(
        (f) =>
          (match.fixtureId && f.id === match.fixtureId) ||
          (f.team1Id === match.team1Id && f.team2Id === match.team2Id) ||
          (f.team1Id === match.team2Id && f.team2Id === match.team1Id)
      ) || null;

    setLinkedFixture(matchFixture(getStoredFixtures(tId)));
    fetchTournamentFixtures(tId).then((list) => {
      setLinkedFixture(matchFixture(list));
    });
  }, [match.fixtureId, match.team1Id, match.team2Id, match.tournamentId, team1.tournamentId]);

  const squad1 = getSquadPlayers(match, team1);
  const squad2 = getSquadPlayers(match, team2);

  const dateStr = match.completedAt || match.createdAt;
  const formattedDate = dateStr
    ? new Date(dateStr).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : linkedFixture?.scheduledDate
    ? `${linkedFixture.scheduledDate}${linkedFixture.scheduledTime ? ` • ${linkedFixture.scheduledTime}` : ''}`
    : 'TBD';

  const renderSquadCard = (team: Team, data: { list: Player[]; isPlayingXI: boolean }) => (
    <Card className="broadcast-card overflow-hidden">
      <CardHeader className="p-3.5 sm:p-4 border-b border-border/80 bg-muted/30 flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <TeamBadge team={team} size="sm" showName={false} className="shrink-0" />
          <div className="min-w-0">
            <CardTitle className="text-sm font-bold font-sans truncate">{team.name}</CardTitle>
            <p className="text-[11px] text-muted-foreground">
              {data.isPlayingXI ? 'Playing Squad' : 'Registered Squad'} • {data.list.length} players
            </p>
          </div>
        </div>
        <Badge variant="outline" className="text-[10px] shrink-0">
          Group {team.group}
        </Badge>
      </CardHeader>
      <CardContent className="p-0">
        {data.list.length === 0 ? (
          <div className="p-6 text-center text-xs text-muted-foreground">
            Squad list unavailable for this team.
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {data.list.map((player, idx) => {
              const isCaptain =
                (team.captainPlayerId && team.captainPlayerId === player.id) ||
                (team.captainName &&
                  team.captainName.trim().toLowerCase() === player.name.trim().toLowerCase());

              return (
                <Link
                  key={player.id}
                  to={`/players/${player.id}`}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 hover:bg-muted/40 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[11px] font-mono text-muted-foreground w-5 tabular-nums shrink-0">
                      {idx + 1}.
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-foreground truncate flex items-center gap-1.5">
                        <span className="truncate">{player.name}</span>
                        {isCaptain && (
                          <span className="text-[10px] font-black px-1.5 py-0 rounded bg-primary/20 text-primary shrink-0">
                            C
                          </span>
                        )}
                      </div>
                      {player.role && (
                        <div className="text-[11px] text-muted-foreground capitalize">
                          {player.role.replace(/_/g, ' ')}
                        </div>
                      )}
                    </div>
                  </div>
                  <Users className="w-3.5 h-3.5 text-muted-foreground/50 shrink-0" />
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-4 font-sans">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderSquadCard(team1, squad1)}
        {renderSquadCard(team2, squad2)}
      </div>

      {/* Match Info Card */}
      <Card className="broadcast-card overflow-hidden">
        <CardHeader className="p-3.5 sm:p-4 border-b border-border/80 bg-muted/30 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm font-bold flex items-center gap-2 font-sans">
            <Info className="w-4 h-4 text-primary shrink-0" />
            <span>Match Info</span>
          </CardTitle>
          {match.status === 'completed' && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-8 text-xs font-semibold gap-1.5"
              onClick={() => {
                const res = exportMatchToExcel(match, team1, team2, { tournamentName });
                toast.success(`Downloaded ${res.fileName}`);
              }}
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              Export Excel
            </Button>
          )}
        </CardHeader>
        <CardContent className="p-0 divide-y divide-border/60 text-xs sm:text-sm">
          <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
            <span className="text-muted-foreground font-medium">Tournament</span>
            <span className="col-span-2 font-semibold text-foreground">
              {tournamentName || 'KAPL 3.0'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
            <span className="text-muted-foreground font-medium">Stage</span>
            <span className="col-span-2 font-semibold text-foreground">
              {MATCH_TYPE_LABELS[match.matchType]}
              {match.matchType === 'group' && match.group ? ` • Group ${match.group}` : ''}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
            <span className="text-muted-foreground font-medium">Status</span>
            <span className="col-span-2 font-semibold text-foreground">
              {computeResultText(match, team1, team2)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
            <span className="text-muted-foreground font-medium flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> Date
            </span>
            <span className="col-span-2 font-semibold text-foreground">{formattedDate}</span>
          </div>
          {linkedFixture?.venue && (
            <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
              <span className="text-muted-foreground font-medium flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Venue
              </span>
              <span className="col-span-2 font-semibold text-foreground">{linkedFixture.venue}</span>
            </div>
          )}
          {match.playerOfTheMatchName && (
            <div className="grid grid-cols-3 gap-2 px-4 py-2.5">
              <span className="text-muted-foreground font-medium">Player of Match</span>
              <span className="col-span-2 font-semibold text-primary">
                {match.playerOfTheMatchName}
                {match.playerOfTheMatchReason ? ` — ${match.playerOfTheMatchReason}` : ''}
              </span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
