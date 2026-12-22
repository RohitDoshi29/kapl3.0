import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Match,
  MatchFixture,
  Team,
  MATCH_TYPE_LABELS,
  DEFAULT_TEAMS,
  DEFAULT_WOMENS_TEAMS,
} from '@/lib/cricketTypes';
import { getStoredFixtures, fetchTournamentFixtures } from '@/lib/fixturesData';
import { LastMatchResult } from './LiveMatchInfo';
import { MatchFixturesCalendar } from './MatchFixturesCalendar';
import { TournamentHonors } from './TournamentHonors';
import { MatchHistory } from './MatchHistory';
import { TeamBadge } from './TeamBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Award, Calendar, Clock, History, MapPin, Trophy } from 'lucide-react';

interface IdleMatchCenterProps {
  activeTournamentId: string;
  tournamentName?: string;
  tournamentMatches: Match[];
  lastCompletedMatch: Match | null;
  getTeam: (id: string) => Team | undefined;
}

export function IdleMatchCenter({
  activeTournamentId,
  tournamentName,
  tournamentMatches,
  lastCompletedMatch,
  getTeam,
}: IdleMatchCenterProps) {
  const [fixtures, setFixtures] = useState<MatchFixture[]>([]);

  useEffect(() => {
    setFixtures(getStoredFixtures(activeTournamentId));
    fetchTournamentFixtures(activeTournamentId).then(setFixtures);
  }, [activeTournamentId]);

  const resolveTeam = (teamId: string): Team | undefined => {
    return (
      getTeam(teamId) ||
      DEFAULT_TEAMS.find((t) => t.id === teamId) ||
      DEFAULT_WOMENS_TEAMS.find((t) => t.id === teamId)
    );
  };

  const nextFixture = fixtures.find((f) => f.status === 'scheduled') || null;
  const nextTeam1 = nextFixture ? resolveTeam(nextFixture.team1Id) : undefined;
  const nextTeam2 = nextFixture ? resolveTeam(nextFixture.team2Id) : undefined;

  const lastTeam1 = lastCompletedMatch ? resolveTeam(lastCompletedMatch.team1Id) : undefined;
  const lastTeam2 = lastCompletedMatch ? resolveTeam(lastCompletedMatch.team2Id) : undefined;
  const lastWinner =
    lastCompletedMatch?.winner ? resolveTeam(lastCompletedMatch.winner) || null : null;

  const hasValidLastMatch = Boolean(lastCompletedMatch && lastTeam1 && lastTeam2);

  return (
    <div className="space-y-5">
      {/* Top 2-Column Match Center Spotlight: Up Next + Last Match Result */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Up Next Spotlight */}
        <Card className="broadcast-card overflow-hidden flex flex-col justify-between">
          <div className="px-4 py-2.5 border-b border-border/80 bg-muted/35 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-muted-foreground">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              <span>Up Next</span>
            </div>
            <Badge variant="outline" className="text-[10px] font-bold">
              {tournamentName || 'KAPL 3.0'}
            </Badge>
          </div>

          <CardContent className="p-4 sm:p-5 flex-1 flex flex-col justify-center space-y-4">
            {nextFixture && nextTeam1 && nextTeam2 ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="gold" className="text-[10px]">
                    {nextFixture.matchType !== 'group'
                      ? MATCH_TYPE_LABELS[nextFixture.matchType]
                      : `Match ${nextFixture.matchNumber || '?'}`}
                  </Badge>
                  {nextFixture.group && (
                    <span className="text-xs font-semibold text-muted-foreground">
                      Group {nextFixture.group}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 py-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <TeamBadge team={nextTeam1} size="md" showName={false} className="shrink-0" />
                    <div className="min-w-0">
                      <div className="font-bold text-sm sm:text-base text-foreground truncate">
                        {nextTeam1.name}
                      </div>
                      <div className="text-[11px] text-muted-foreground">Group {nextTeam1.group}</div>
                    </div>
                  </div>

                  <div className="w-8 h-8 rounded-full bg-muted border border-border flex items-center justify-center text-[11px] font-black text-muted-foreground shrink-0">
                    VS
                  </div>

                  <div className="flex items-center justify-end gap-2.5 min-w-0 text-right">
                    <div className="min-w-0">
                      <div className="font-bold text-sm sm:text-base text-foreground truncate">
                        {nextTeam2.name}
                      </div>
                      <div className="text-[11px] text-muted-foreground">Group {nextTeam2.group}</div>
                    </div>
                    <TeamBadge team={nextTeam2} size="md" showName={false} className="shrink-0" />
                  </div>
                </div>

                <div className="pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5 font-medium text-foreground">
                    <Clock className="w-3.5 h-3.5 text-primary" />
                    <span>
                      {nextFixture.scheduledDate || 'Schedule TBD'}
                      {nextFixture.scheduledTime ? ` • ${nextFixture.scheduledTime}` : ''}
                    </span>
                  </div>
                  {nextFixture.venue && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{nextFixture.venue}</span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="py-4 text-center space-y-2.5">
                <Trophy className="w-8 h-8 text-primary mx-auto opacity-80" />
                <div className="space-y-1">
                  <h2 className="text-base sm:text-lg font-bold font-display text-foreground">
                    No Live Match Right Now
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto">
                    All scheduled fixtures are complete or waiting for the next round draw. Live scores appear here automatically when play begins.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Last Match Result or Quick Standings Spotlight */}
        {hasValidLastMatch && lastCompletedMatch && lastTeam1 && lastTeam2 ? (
          <div className="flex flex-col gap-2">
            <LastMatchResult
              match={lastCompletedMatch}
              team1={lastTeam1}
              team2={lastTeam2}
              winnerTeam={lastWinner}
              className="flex-1"
            />
            <Link to={`/match/${lastCompletedMatch.id}`}>
              <Button
                variant="outline"
                size="sm"
                className="w-full min-h-[40px] rounded-xl font-bold text-xs justify-center"
              >
                Open Full Scorecard, Overs &amp; Graphs
              </Button>
            </Link>
          </div>
        ) : (
          <Card className="broadcast-card overflow-hidden flex flex-col justify-between">
            <div className="px-4 py-2.5 border-b border-border/80 bg-muted/35 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-muted-foreground">
              <Trophy className="w-3.5 h-3.5 text-primary" />
              <span>Tournament Hub</span>
            </div>
            <CardContent className="p-4 sm:p-5 flex-1 flex flex-col justify-center space-y-4">
              <div className="space-y-1">
                <h2 className="text-base sm:text-lg font-bold font-display text-foreground">
                  Track Every Over, Group Table &amp; Cap Race
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Explore points tables, knockout brackets, and player stats across KAPL 3.0 while waiting for the next toss.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to="/points">
                  <Button variant="default" size="sm" className="min-h-[40px] rounded-xl font-bold text-xs">
                    Points Table
                  </Button>
                </Link>
                <Link to="/bracket">
                  <Button variant="outline" size="sm" className="min-h-[40px] rounded-xl font-bold text-xs">
                    Knockout Bracket
                  </Button>
                </Link>
                <Link to="/players">
                  <Button variant="outline" size="sm" className="min-h-[40px] rounded-xl font-bold text-xs">
                    Players Directory
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Tabbed Secondary Content: Schedule | Honors | Results */}
      <Tabs defaultValue="schedule" className="w-full space-y-3">
        <TabsList className="grid grid-cols-3 w-full sm:w-auto sm:inline-grid h-auto p-1 rounded-xl bg-muted border border-border">
          <TabsTrigger
            value="schedule"
            className="min-h-[44px] sm:min-h-[38px] text-xs sm:text-sm font-bold rounded-lg gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Schedule</span>
          </TabsTrigger>
          <TabsTrigger
            value="honors"
            className="min-h-[44px] sm:min-h-[38px] text-xs sm:text-sm font-bold rounded-lg gap-1.5"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Honors</span>
          </TabsTrigger>
          <TabsTrigger
            value="results"
            className="min-h-[44px] sm:min-h-[38px] text-xs sm:text-sm font-bold rounded-lg gap-1.5"
          >
            <History className="w-3.5 h-3.5" />
            <span>Results ({tournamentMatches.filter((m) => m.status === 'completed').length})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="schedule" className="mt-0">
          <MatchFixturesCalendar hideLiveAlert />
        </TabsContent>

        <TabsContent value="honors" className="mt-0">
          <TournamentHonors tournamentId={activeTournamentId} showEmptyState />
        </TabsContent>

        <TabsContent value="results" className="mt-0 space-y-3">
          {tournamentMatches.some((m) => m.status === 'completed') ? (
            <>
              <MatchHistory matchHistory={tournamentMatches} getTeam={getTeam} limit={10} />
              <div className="flex justify-center">
                <Link to="/matches?status=completed">
                  <Button variant="outline" size="sm" className="min-h-[40px] text-xs font-bold">
                    Browse All Completed Matches
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <Card className="broadcast-card">
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                Completed match summaries and Excel downloads will appear here after the first match finishes.
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
