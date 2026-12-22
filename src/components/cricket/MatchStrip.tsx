import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCricketStore } from '@/hooks/useCricketStore';
import { useTournament } from '@/contexts/TournamentContext';
import { Match, MatchFixture, MATCH_TYPE_LABELS } from '@/lib/cricketTypes';
import { getStoredFixtures, fetchTournamentFixtures } from '@/lib/fixturesData';
import {
  computeResultText,
  getShortTeamLabel,
  resolveInningsTeams,
  resolveMatchTeam,
} from '@/lib/matchAnalytics';
import { TeamBadge } from './TeamBadge';
import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';

interface MatchStripProps {
  activeMatchId?: string;
  className?: string;
}

export function MatchStrip({ activeMatchId, className }: MatchStripProps) {
  const { activeTournamentId } = useTournament();
  const { matchState, allTournamentMatches, matchHistory, getTeam } =
    useCricketStore(activeTournamentId);
  const [fixtures, setFixtures] = useState<MatchFixture[]>([]);

  useEffect(() => {
    setFixtures(getStoredFixtures(activeTournamentId));
    fetchTournamentFixtures(activeTournamentId).then(setFixtures);
  }, [activeTournamentId]);

  const liveCandidate = matchState.currentMatch || allTournamentMatches?.[activeTournamentId] || null;
  const liveMatch =
    liveCandidate &&
    (liveCandidate.status === 'live' || liveCandidate.status === 'super_over') &&
    ((liveCandidate.tournamentId || 'kapl-3-mens') === activeTournamentId)
      ? liveCandidate
      : null;

  const completedMatches = matchHistory
    .filter((m) => {
      const tId = m.tournamentId || getTeam(m.team1Id)?.tournamentId || 'kapl-3-mens';
      return m.status === 'completed' && tId === activeTournamentId;
    })
    .slice(-6)
    .reverse();

  const upcomingFixtures = fixtures
    .filter((f) => f.status === 'scheduled')
    .slice(0, 3);

  const hasAnyItem = Boolean(liveMatch || completedMatches.length > 0 || upcomingFixtures.length > 0);
  if (!hasAnyItem) return null;

  const renderMatchCard = (m: Match, isLive: boolean) => {
    const t1 = resolveMatchTeam(getTeam, m.team1Id);
    const t2 = resolveMatchTeam(getTeam, m.team2Id);
    if (!t1 || !t2) return null;

    const inn1 = m.innings1;
    const inn2 = m.innings2;
    const firstTeam = inn1 ? resolveInningsTeams(inn1, t1, t2).battingTeam : t1;
    const secondTeam = firstTeam.id === t1.id ? t2 : t1;
    const isActive = activeMatchId === m.id;
    const resultText = computeResultText(m, t1, t2);

    return (
      <Link
        key={m.id}
        to={isLive ? '/' : `/match/${m.id}`}
        className={cn(
          'shrink-0 w-[280px] sm:w-[304px] rounded-xl border bg-card px-4 py-3 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          isActive
            ? 'border-primary ring-1 ring-primary/40 bg-primary/5'
            : isLive
            ? 'border-rose-500/50'
            : 'border-border'
        )}
      >
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold mb-2.5">
          <span className="text-muted-foreground uppercase tracking-wide truncate">
            {MATCH_TYPE_LABELS[m.matchType]}
            {m.matchType === 'group' && m.group ? ` • Grp ${m.group}` : ''}
          </span>
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 text-rose-400 font-black uppercase shrink-0">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              Live
            </span>
          ) : (
            <span className="text-emerald-400 font-bold uppercase shrink-0">Result</span>
          )}
        </div>

        <div className="space-y-2 tabular-nums text-sm">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <TeamBadge team={firstTeam} size="sm" showName={false} className="w-7 h-7 shrink-0 [&>div]:w-7 [&>div]:h-7 [&>div>span]:text-[11px]" />
              <span className="font-bold text-foreground truncate">
                {getShortTeamLabel(firstTeam)}
              </span>
            </div>
            <span className="text-base font-bold text-foreground shrink-0">
              {inn1 ? `${inn1.runs}/${inn1.wickets}` : '-'}
              {inn1 && (
                <span className="text-xs font-normal text-muted-foreground ml-1">
                  ({inn1.currentOver}.{inn1.currentBall})
                </span>
              )}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <TeamBadge team={secondTeam} size="sm" showName={false} className="w-7 h-7 shrink-0 [&>div]:w-7 [&>div]:h-7 [&>div>span]:text-[11px]" />
              <span className="font-bold text-foreground truncate">
                {getShortTeamLabel(secondTeam)}
              </span>
            </div>
            <span className="text-base font-bold text-foreground shrink-0">
              {inn2 ? `${inn2.runs}/${inn2.wickets}` : isLive ? 'Yet to bat' : '-'}
              {inn2 && (
                <span className="text-xs font-normal text-muted-foreground ml-1">
                  ({inn2.currentOver}.{inn2.currentBall})
                </span>
              )}
            </span>
          </div>
        </div>

        <div className="mt-2.5 pt-2 border-t border-border/60 text-xs font-semibold truncate text-muted-foreground">
          {isLive ? <span className="text-primary font-bold">{resultText}</span> : resultText}
        </div>
      </Link>
    );
  };

  return (
    <div className={cn('w-full border-b border-border bg-muted/25', className)}>
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-3">
        <div className="flex items-stretch gap-3 overflow-x-auto scrollbar-hide pb-0.5">
          {liveMatch && renderMatchCard(liveMatch, true)}
          {completedMatches.map((m) => renderMatchCard(m, false))}

          {upcomingFixtures.map((fixture) => {
            const t1 = resolveMatchTeam(getTeam, fixture.team1Id);
            const t2 = resolveMatchTeam(getTeam, fixture.team2Id);
            return (
              <Link
                key={fixture.id}
                to="/matches?status=scheduled"
                className="shrink-0 w-[250px] sm:w-[270px] rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:border-primary/40 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold mb-2.5">
                  <span className="text-muted-foreground uppercase tracking-wide truncate">
                    {fixture.matchType !== 'group'
                      ? MATCH_TYPE_LABELS[fixture.matchType]
                      : `Match ${fixture.matchNumber || '?'}`}
                  </span>
                  <span className="text-amber-400 font-bold uppercase shrink-0">Upcoming</span>
                </div>

                <div className="space-y-2 text-sm font-bold text-foreground">
                  <div className="truncate">{t1 ? getShortTeamLabel(t1) : fixture.team1Id}</div>
                  <div className="truncate">{t2 ? getShortTeamLabel(t2) : fixture.team2Id}</div>
                </div>

                <div className="mt-2.5 pt-2 border-t border-border/60 text-xs text-muted-foreground truncate">
                  {fixture.scheduledDate || 'Date TBD'}
                  {fixture.scheduledTime ? ` • ${fixture.scheduledTime}` : ''}
                </div>
              </Link>
            );
          })}

          <Link
            to="/matches"
            className="shrink-0 w-[132px] sm:w-[144px] rounded-xl border border-dashed border-border bg-card/60 hover:bg-muted/60 hover:border-primary/40 transition-colors flex flex-col items-center justify-center gap-1.5 px-3 text-center"
          >
            <span className="text-sm font-bold text-foreground">All Matches</span>
            <ChevronRight className="w-5 h-5 text-primary" />
          </Link>
        </div>
      </div>
    </div>
  );
}
