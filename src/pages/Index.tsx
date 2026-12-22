import { useEffect, useRef, useMemo } from 'react';
import { useCricketStore } from '@/hooks/useCricketStore';
import { useTournament } from '@/contexts/TournamentContext';
import { Header } from '@/components/cricket/Header';
import { Navigation } from '@/components/cricket/Navigation';
import { MultiMatchLiveBar } from '@/components/cricket/MultiMatchLiveBar';
import { MatchStrip } from '@/components/cricket/MatchStrip';
import { MatchCenterView } from '@/components/cricket/MatchCenterView';
import { IdleMatchCenter } from '@/components/cricket/IdleMatchCenter';
import { DEFAULT_TEAMS, DEFAULT_WOMENS_TEAMS } from '@/lib/cricketTypes';
import { CricketAnimation, useCricketAnimation } from '@/components/cricket/CricketAnimations';

const Index = () => {
  const { activeTournamentId, currentTournament } = useTournament();
  const { matchState, allTournamentMatches, matchHistory, getTeam, isLoaded } =
    useCricketStore(activeTournamentId);
  const { animation, triggerFour, triggerSix, triggerWicket, triggerWinner, clearAnimation } =
    useCricketAnimation();
  const lastProcessedBallRef = useRef<string | null>(null);

  let rawMatch = matchState.currentMatch;
  if (!rawMatch && allTournamentMatches?.[activeTournamentId]) {
    rawMatch = allTournamentMatches[activeTournamentId];
  }
  if (!rawMatch) {
    try {
      const cached =
        localStorage.getItem(`kapl_local_match_state_${activeTournamentId}`) ||
        localStorage.getItem('kapl_local_match_state');
      if (cached) {
        const parsed = JSON.parse(cached);
        const m = parsed.current_match;
        if (m && (m.status === 'live' || m.status === 'super_over')) {
          const tId = m.tournamentId || getTeam(m.team1Id)?.tournamentId || 'kapl-3-mens';
          if (tId === activeTournamentId) {
            rawMatch = m;
          }
        }
      }
    } catch {
      // Ignore malformed local cache
    }
  }

  const matchTournId =
    rawMatch?.tournamentId ||
    (rawMatch
      ? getTeam(rawMatch.team1Id)?.tournamentId ||
        DEFAULT_TEAMS.find((t) => t.id === rawMatch.team1Id)?.tournamentId ||
        DEFAULT_WOMENS_TEAMS.find((t) => t.id === rawMatch.team1Id)?.tournamentId
      : null) ||
    'kapl-3-mens';

  const isMatchInActiveTournament = Boolean(
    rawMatch &&
      (matchTournId === activeTournamentId ||
        (!rawMatch.tournamentId && activeTournamentId === 'kapl-3-mens'))
  );
  const match = isMatchInActiveTournament ? rawMatch : null;

  const team1 = match
    ? getTeam(match.team1Id) ||
      DEFAULT_TEAMS.find((t) => t.id === match.team1Id) ||
      DEFAULT_WOMENS_TEAMS.find((t) => t.id === match.team1Id)
    : null;
  const team2 = match
    ? getTeam(match.team2Id) ||
      DEFAULT_TEAMS.find((t) => t.id === match.team2Id) ||
      DEFAULT_WOMENS_TEAMS.find((t) => t.id === match.team2Id)
    : null;

  const currentInnings = match
    ? match.currentInnings === 1
      ? match.innings1
      : match.innings2
    : null;

  const allBalls = useMemo(() => {
    return currentInnings?.overs?.flatMap((o) => o.balls) || [];
  }, [currentInnings?.overs]);

  // Filter tournament-specific match history
  const tournamentMatches = matchHistory.filter((m) => {
    const tId = m.tournamentId || getTeam(m.team1Id)?.tournamentId || 'kapl-3-mens';
    return tId === activeTournamentId;
  });

  const completedMatches = tournamentMatches.filter((m) => m.status === 'completed');
  const lastCompletedMatch =
    completedMatches.length > 0 ? completedMatches[completedMatches.length - 1] : null;

  // Trigger boundary / wicket animations for spectators based on last ball
  useEffect(() => {
    if (!allBalls.length) return;

    const lastBall = allBalls[allBalls.length - 1];
    if (!lastBall || lastBall.id === lastProcessedBallRef.current) return;

    lastProcessedBallRef.current = lastBall.id;

    if (lastBall.isWicket) {
      triggerWicket();
    } else if (lastBall.runs === 6 && !lastBall.isExtra) {
      triggerSix();
    } else if (lastBall.runs === 4 && !lastBall.isExtra) {
      triggerFour();
    }
  }, [allBalls, triggerFour, triggerSix, triggerWicket]);

  // Trigger winner animation when match completes
  useEffect(() => {
    if (match?.status === 'completed' && match.winner) {
      const winnerTeam = getTeam(match.winner);
      if (winnerTeam) {
        triggerWinner(winnerTeam.name);
      }
    }
  }, [match?.status, match?.winner, getTeam, triggerWinner]);

  if (!isLoaded && (!team1 || !team2) && completedMatches.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-sm font-medium text-muted-foreground">
          Loading match center...
        </div>
      </div>
    );
  }

  return (
    <>
      <CricketAnimation
        type={animation.type}
        teamName={animation.teamName}
        onComplete={clearAnimation}
      />

      <div className="min-h-screen bg-background pb-24 md:pb-10 font-sans">
        <Header />
        <Navigation />
        <MultiMatchLiveBar />
        <MatchStrip activeMatchId={match?.id} />

        <main className="max-w-6xl mx-auto px-3 sm:px-4 py-3.5 sm:py-5 space-y-4">
          {match && team1 && team2 ? (
            <MatchCenterView
              match={match}
              team1={team1}
              team2={team2}
              activeTournamentId={activeTournamentId}
              tournamentName={currentTournament?.name}
              recentMatches={tournamentMatches}
              getTeam={getTeam}
            />
          ) : (
            <IdleMatchCenter
              activeTournamentId={activeTournamentId}
              tournamentName={currentTournament?.name}
              tournamentMatches={tournamentMatches}
              lastCompletedMatch={lastCompletedMatch}
              getTeam={getTeam}
            />
          )}
        </main>
      </div>
    </>
  );
};

export default Index;
