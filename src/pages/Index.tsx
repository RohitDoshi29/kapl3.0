import { useEffect, useRef, useMemo, useState } from 'react';
import { useCricketStore } from '@/hooks/useCricketStore';
import { useTournament } from '@/contexts/TournamentContext';
import { Header } from '@/components/cricket/Header';
import { Navigation } from '@/components/cricket/Navigation';
import { LiveScoreHero } from '@/components/cricket/LiveScoreHero';
import { MatchPredictionWidget } from '@/components/cricket/MatchPredictionWidget';
import { LiveMatchPulseCard } from '@/components/cricket/LiveMatchPulseCard';
import { MultiMatchLiveBar } from '@/components/cricket/MultiMatchLiveBar';
import { BallTicker } from '@/components/cricket/BallTicker';
import { OverTable } from '@/components/cricket/OverTable';
import {
  ActivePlayersGrid,
  MatchScorecardView,
  PlayerOfMatchBanner,
} from '@/components/cricket/LiveMatchInfo';
import { MatchHistory } from '@/components/cricket/MatchHistory';
import { DEFAULT_TEAMS, DEFAULT_WOMENS_TEAMS } from '@/lib/cricketTypes';
import { CricketAnimation, useCricketAnimation } from '@/components/cricket/CricketAnimations';
import { TournamentHonors } from '@/components/cricket/TournamentHonors';
import { LiveCommentaryFeed } from '@/components/cricket/LiveCommentaryFeed';
import { MatchFixturesCalendar } from '@/components/cricket/MatchFixturesCalendar';
import { IdleMatchCenter } from '@/components/cricket/IdleMatchCenter';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, ClipboardList, ListOrdered, Radio } from 'lucide-react';

const Index = () => {
  const { activeTournamentId, currentTournament } = useTournament();
  const { matchState, allTournamentMatches, matchHistory, getTeam, isLoaded } =
    useCricketStore(activeTournamentId);
  const { animation, triggerFour, triggerSix, triggerWicket, triggerWinner, clearAnimation } =
    useCricketAnimation();
  const lastProcessedBallRef = useRef<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('live');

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
      ? match.innings1 || {
          battingTeamId: match.team1Id,
          bowlingTeamId: match.team2Id,
          runs: 0,
          wickets: 0,
          overs: [{ number: 1, balls: [] }],
          currentOver: 0,
          currentBall: 0,
          batterStats: {},
          bowlerStats: {},
          battingOrder: [],
        }
      : match.innings2 || {
          battingTeamId: match.team2Id,
          bowlingTeamId: match.team1Id,
          runs: 0,
          wickets: 0,
          overs: [{ number: 1, balls: [] }],
          currentOver: 0,
          currentBall: 0,
          batterStats: {},
          bowlerStats: {},
          battingOrder: [],
        }
    : null;

  const battingTeam =
    team1 && team2
      ? currentInnings?.battingTeamId === team2.id
        ? team2
        : team1
      : null;
  const bowlingTeam =
    team1 && team2
      ? battingTeam?.id === team1.id
        ? team2
        : team1
      : null;

  const allBalls = useMemo(() => {
    return currentInnings?.overs.flatMap((o) => o.balls) || [];
  }, [currentInnings?.overs]);

  // Filter tournament-specific match history
  const tournamentMatches = matchHistory.filter((m) => {
    const tId = m.tournamentId || getTeam(m.team1Id)?.tournamentId || 'kapl-3-mens';
    return tId === activeTournamentId;
  });

  const completedMatches = tournamentMatches.filter((m) => m.status === 'completed');
  const lastCompletedMatch =
    completedMatches.length > 0 ? completedMatches[completedMatches.length - 1] : null;

  useEffect(() => {
    setActiveTab('live');
  }, [match?.id, activeTournamentId]);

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

      <div className="min-h-screen bg-background pb-24 md:pb-10">
        <Header />
        <Navigation />
        <MultiMatchLiveBar />

        <main className="max-w-6xl mx-auto px-3 sm:px-4 py-3.5 sm:py-5 space-y-4">
          {match && team1 && team2 && currentInnings && battingTeam && bowlingTeam ? (
            <>
              {/* Pinned Top Stack: Unified Broadcast Hero + This Over / Recent Balls */}
              <div className="space-y-3">
                <LiveScoreHero
                  match={match}
                  battingTeam={battingTeam}
                  bowlingTeam={bowlingTeam}
                  currentInnings={currentInnings}
                  team1={team1}
                  team2={team2}
                />

                <BallTicker
                  balls={allBalls}
                  overs={currentInnings.overs}
                  currentOverNumber={currentInnings.currentOver + 1}
                />
              </div>

              {/* Match Center Body: Mobile Tabbed Stack / Desktop 2-Column Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
                <div className="lg:col-span-8 min-w-0">
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-4">
                    <TabsList className="grid grid-cols-4 w-full sm:w-auto sm:inline-grid h-auto p-1 rounded-xl bg-muted border border-border">
                      <TabsTrigger
                        value="live"
                        className="min-h-[44px] sm:min-h-[38px] text-xs sm:text-sm font-bold rounded-lg gap-1.5"
                      >
                        <Radio className="w-3.5 h-3.5 hidden sm:inline" />
                        <span>Live</span>
                      </TabsTrigger>
                      <TabsTrigger
                        value="scorecard"
                        className="min-h-[44px] sm:min-h-[38px] text-xs sm:text-sm font-bold rounded-lg gap-1.5"
                      >
                        <ClipboardList className="w-3.5 h-3.5 hidden sm:inline" />
                        <span>Scorecard</span>
                      </TabsTrigger>
                      <TabsTrigger
                        value="overs"
                        className="min-h-[44px] sm:min-h-[38px] text-xs sm:text-sm font-bold rounded-lg gap-1.5"
                      >
                        <ListOrdered className="w-3.5 h-3.5 hidden sm:inline" />
                        <span>Overs</span>
                      </TabsTrigger>
                      <TabsTrigger
                        value="schedule"
                        className="min-h-[44px] sm:min-h-[38px] text-xs sm:text-sm font-bold rounded-lg gap-1.5"
                      >
                        <Calendar className="w-3.5 h-3.5 hidden sm:inline" />
                        <span>Schedule</span>
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="live" className="mt-0 space-y-4">
                      <PlayerOfMatchBanner match={match} />

                      <ActivePlayersGrid
                        battingTeam={battingTeam}
                        bowlingTeam={bowlingTeam}
                        currentInnings={currentInnings}
                      />

                      {/* Mobile-only Winner Prediction inside Live tab (Desktop uses sticky right rail) */}
                      <MatchPredictionWidget
                        match={match}
                        team1={team1}
                        team2={team2}
                        className="lg:hidden"
                      />

                      <LiveCommentaryFeed
                        currentInnings={currentInnings}
                        battingTeam={battingTeam}
                        bowlingTeam={bowlingTeam}
                        inningsNumber={match.currentInnings}
                      />
                    </TabsContent>

                    <TabsContent value="scorecard" className="mt-0">
                      <MatchScorecardView match={match} team1={team1} team2={team2} />
                    </TabsContent>

                    <TabsContent value="overs" className="mt-0">
                      <OverTable overs={currentInnings.overs} embedded />
                    </TabsContent>

                    <TabsContent value="schedule" className="mt-0 space-y-5">
                      <MatchFixturesCalendar hideLiveAlert />
                      <TournamentHonors tournamentId={activeTournamentId} showEmptyState />
                      <MatchHistory matchHistory={tournamentMatches} getTeam={getTeam} limit={10} />
                    </TabsContent>
                  </Tabs>
                </div>

                {/* Desktop Sticky Right Rail: Prediction + Match Pulse + Tournament Snapshot */}
                <aside className="hidden lg:flex lg:col-span-4 lg:sticky lg:top-16 flex-col gap-4">
                  <MatchPredictionWidget match={match} team1={team1} team2={team2} />
                  <LiveMatchPulseCard
                    match={match}
                    currentInnings={currentInnings}
                    activeTournamentId={activeTournamentId}
                    getTeam={getTeam}
                    onOpenSchedule={() => setActiveTab('schedule')}
                  />
                </aside>
              </div>
            </>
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
