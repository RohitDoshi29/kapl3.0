import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCricketStore } from '@/hooks/useCricketStore';
import { useTournament } from '@/contexts/TournamentContext';
import { Header } from '@/components/cricket/Header';
import { Navigation } from '@/components/cricket/Navigation';
import { MultiMatchLiveBar } from '@/components/cricket/MultiMatchLiveBar';
import { MatchStrip } from '@/components/cricket/MatchStrip';
import { MatchCenterView } from '@/components/cricket/MatchCenterView';
import { Match } from '@/lib/cricketTypes';
import { resolveMatchTeam } from '@/lib/matchAnalytics';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function MatchDetail() {
  const { id } = useParams<{ id: string }>();
  const { activeTournamentId, currentTournament } = useTournament();
  const { matchState, allTournamentMatches, matchHistory, getTeam, isLoaded } =
    useCricketStore(activeTournamentId);

  const match = useMemo<Match | null>(() => {
    if (!id) return null;

    if (matchState.currentMatch?.id === id) return matchState.currentMatch;

    const acrossTournaments = Object.values(allTournamentMatches || {}).find(
      (m) => m && m.id === id
    );
    if (acrossTournaments) return acrossTournaments;

    const fromHistory = matchHistory.find((m) => m.id === id);
    if (fromHistory) return fromHistory;

    try {
      const keys = [
        `kapl_local_match_state_${activeTournamentId}`,
        'kapl_local_match_state_kapl-3-mens',
        'kapl_local_match_state_kapl-3-womens',
        'kapl_local_match_state',
      ];
      for (const key of keys) {
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (parsed?.current_match?.id === id) {
          return parsed.current_match as Match;
        }
      }
    } catch {
      // Ignore malformed localStorage cache
    }

    return null;
  }, [id, matchState.currentMatch, allTournamentMatches, matchHistory, activeTournamentId]);

  const team1 = match ? resolveMatchTeam(getTeam, match.team1Id) : undefined;
  const team2 = match ? resolveMatchTeam(getTeam, match.team2Id) : undefined;

  const tournamentMatches = useMemo(
    () =>
      matchHistory.filter((m) => {
        const tId = m.tournamentId || getTeam(m.team1Id)?.tournamentId || 'kapl-3-mens';
        return tId === (match?.tournamentId || activeTournamentId);
      }),
    [matchHistory, match?.tournamentId, activeTournamentId, getTeam]
  );

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-10 font-sans">
      <Header />
      <Navigation />
      <MultiMatchLiveBar />
      <MatchStrip activeMatchId={id} />

      <main className="max-w-6xl mx-auto px-3 sm:px-4 py-3.5 sm:py-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <Link
            to="/matches"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Matches</span>
          </Link>
        </div>

        {!isLoaded && !match ? (
          <div className="py-20 text-center text-sm text-muted-foreground animate-pulse">
            Loading match scorecard...
          </div>
        ) : match && team1 && team2 ? (
          <MatchCenterView
            match={match}
            team1={team1}
            team2={team2}
            activeTournamentId={match.tournamentId || activeTournamentId}
            tournamentName={currentTournament?.name}
            recentMatches={tournamentMatches}
            getTeam={getTeam}
          />
        ) : (
          <Card className="broadcast-card">
            <CardContent className="py-16 text-center space-y-3">
              <h1 className="text-lg font-bold text-foreground font-sans">Match Not Found</h1>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                We couldn&apos;t find records for this match ID. Browse the archive to view all completed and upcoming matches.
              </p>
              <div className="flex items-center justify-center gap-2 pt-2">
                <Link to="/matches">
                  <Button size="sm" className="font-bold">Browse All Matches</Button>
                </Link>
                <Link to="/">
                  <Button variant="outline" size="sm" className="font-bold">Back to Live</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
