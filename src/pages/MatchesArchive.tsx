import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCricketStore } from '@/hooks/useCricketStore';
import { useTournament } from '@/contexts/TournamentContext';
import { Header } from '@/components/cricket/Header';
import { Navigation } from '@/components/cricket/Navigation';
import { MultiMatchLiveBar } from '@/components/cricket/MultiMatchLiveBar';
import { TeamBadge } from '@/components/cricket/TeamBadge';
import { Match, MatchFixture, MATCH_TYPE_LABELS } from '@/lib/cricketTypes';
import { getStoredFixtures, fetchTournamentFixtures } from '@/lib/fixturesData';
import {
  computeResultText,
  resolveInningsTeams,
  resolveMatchTeam,
} from '@/lib/matchAnalytics';
import { exportAllMatchesToExcel, exportMatchToExcel } from '@/lib/exportMatchToExcel';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Calendar,
  ChevronRight,
  Clock,
  Download,
  FileSpreadsheet,
  MapPin,
  Search,
  Trophy,
} from 'lucide-react';
import { toast } from 'sonner';

type StatusFilter = 'all' | 'live' | 'completed' | 'scheduled';
type StageFilter = 'all' | 'A' | 'B' | 'knockout';

export default function MatchesArchive() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = (searchParams.get('status') as StatusFilter) || 'all';
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(
    ['all', 'live', 'completed', 'scheduled'].includes(initialStatus) ? initialStatus : 'all'
  );
  const [stageFilter, setStageFilter] = useState<StageFilter>('all');
  const [teamFilter, setTeamFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [fixtures, setFixtures] = useState<MatchFixture[]>([]);

  const { activeTournamentId, currentTournament } = useTournament();
  const { teams, matchState, allTournamentMatches, matchHistory, getTeam } =
    useCricketStore(activeTournamentId);

  useEffect(() => {
    setFixtures(getStoredFixtures(activeTournamentId));
    fetchTournamentFixtures(activeTournamentId).then(setFixtures);
  }, [activeTournamentId]);

  const handleStatusChange = (next: StatusFilter) => {
    setStatusFilter(next);
    if (next === 'all') {
      searchParams.delete('status');
    } else {
      searchParams.set('status', next);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const liveCandidate =
    matchState.currentMatch || allTournamentMatches?.[activeTournamentId] || null;
  const liveMatch =
    liveCandidate &&
    (liveCandidate.status === 'live' || liveCandidate.status === 'super_over') &&
    (liveCandidate.tournamentId || 'kapl-3-mens') === activeTournamentId
      ? liveCandidate
      : null;

  const completedMatches = useMemo(() => {
    return matchHistory
      .filter((m) => {
        const tId = m.tournamentId || getTeam(m.team1Id)?.tournamentId || 'kapl-3-mens';
        return m.status === 'completed' && tId === activeTournamentId;
      })
      .slice()
      .reverse();
  }, [matchHistory, activeTournamentId, getTeam]);

  const upcomingFixtures = useMemo(() => {
    return fixtures.filter((f) => {
      if (f.status !== 'scheduled') return false;
      if (
        liveMatch &&
        (((liveMatch as { fixtureId?: string }).fixtureId === f.id) ||
          (liveMatch.team1Id === f.team1Id && liveMatch.team2Id === f.team2Id) ||
          (liveMatch.team1Id === f.team2Id && liveMatch.team2Id === f.team1Id))
      ) {
        return false;
      }
      return true;
    });
  }, [fixtures, liveMatch]);

  const matchesFilter = (
    matchType: string,
    group: string | undefined,
    team1Id: string,
    team2Id: string,
    potmName?: string
  ) => {
    if (stageFilter === 'A' && group !== 'A') return false;
    if (stageFilter === 'B' && group !== 'B') return false;
    if (stageFilter === 'knockout' && matchType === 'group') return false;
    if (teamFilter !== 'all' && team1Id !== teamFilter && team2Id !== teamFilter) return false;

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const t1 = resolveMatchTeam(getTeam, team1Id);
      const t2 = resolveMatchTeam(getTeam, team2Id);
      const haystack = `${t1?.name || ''} ${t2?.name || ''} ${MATCH_TYPE_LABELS[matchType as keyof typeof MATCH_TYPE_LABELS] || ''} ${potmName || ''}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  };

  const filteredLive =
    liveMatch &&
    (statusFilter === 'all' || statusFilter === 'live') &&
    matchesFilter(liveMatch.matchType, liveMatch.group, liveMatch.team1Id, liveMatch.team2Id)
      ? liveMatch
      : null;

  const filteredCompleted =
    statusFilter === 'all' || statusFilter === 'completed'
      ? completedMatches.filter((m) =>
          matchesFilter(m.matchType, m.group, m.team1Id, m.team2Id, m.playerOfTheMatchName)
        )
      : [];

  const filteredUpcoming =
    statusFilter === 'all' || statusFilter === 'scheduled'
      ? upcomingFixtures.filter((f) =>
          matchesFilter(f.matchType, f.group, f.team1Id, f.team2Id)
        )
      : [];

  const tournamentTeams = teams.filter(
    (t) => (t.tournamentId || 'kapl-3-mens') === activeTournamentId
  );

  const renderPlayMatchCard = (m: Match, isLiveCard: boolean) => {
    const t1 = resolveMatchTeam(getTeam, m.team1Id);
    const t2 = resolveMatchTeam(getTeam, m.team2Id);
    if (!t1 || !t2) return null;

    const inn1 = m.innings1;
    const inn2 = m.innings2;
    const firstTeam = inn1 ? resolveInningsTeams(inn1, t1, t2).battingTeam : t1;
    const secondTeam = firstTeam.id === t1.id ? t2 : t1;
    const resultText = computeResultText(m, t1, t2);
    const dateVal = m.completedAt || m.createdAt;
    const dateText = dateVal
      ? new Date(dateVal).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
      : null;

    return (
      <Link
        key={m.id}
        to={isLiveCard ? '/' : `/match/${m.id}`}
        className="block rounded-xl border border-border bg-card hover:border-primary/50 transition-colors overflow-hidden"
      >
        <div className="px-3.5 py-2 border-b border-border/70 bg-muted/30 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            {isLiveCard ? (
              <span className="inline-flex items-center gap-1 rounded bg-rose-500/15 border border-rose-500/35 px-1.5 py-0.5 text-[10px] font-black uppercase text-rose-400 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                Live
              </span>
            ) : (
              <Badge variant="secondary" className="text-[10px] font-bold uppercase px-1.5 py-0 shrink-0">
                Result
              </Badge>
            )}
            <span className="font-semibold text-muted-foreground truncate">
              {MATCH_TYPE_LABELS[m.matchType]}
              {m.matchType === 'group' && m.group ? ` • Group ${m.group}` : ''}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {dateText && <span className="text-[11px] text-muted-foreground">{dateText}</span>}
            {!isLiveCard && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-emerald-400 hover:text-emerald-300"
                title="Download Match Excel (.xlsx)"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const res = exportMatchToExcel(m, t1, t2, {
                    tournamentName: currentTournament?.name,
                  });
                  toast.success(`Downloaded ${res.fileName}`);
                }}
              >
                <Download className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </div>

        <div className="p-3.5 space-y-2 tabular-nums">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <TeamBadge team={firstTeam} size="sm" showName={false} className="shrink-0" />
              <span className="text-sm font-bold text-foreground truncate">{firstTeam.name}</span>
            </div>
            <span className="text-sm font-bold text-foreground shrink-0">
              {inn1 ? `${inn1.runs}/${inn1.wickets}` : '-'}
              {inn1 && (
                <span className="text-xs font-normal text-muted-foreground ml-1">
                  ({inn1.currentOver}.{inn1.currentBall})
                </span>
              )}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <TeamBadge team={secondTeam} size="sm" showName={false} className="shrink-0" />
              <span className="text-sm font-bold text-foreground truncate">{secondTeam.name}</span>
            </div>
            <span className="text-sm font-bold text-foreground shrink-0">
              {inn2 ? `${inn2.runs}/${inn2.wickets}` : isLiveCard ? 'Yet to bat' : '-'}
              {inn2 && (
                <span className="text-xs font-normal text-muted-foreground ml-1">
                  ({inn2.currentOver}.{inn2.currentBall})
                </span>
              )}
            </span>
          </div>

          <div className="pt-2 border-t border-border/60 flex items-center justify-between gap-2 text-xs">
            <span className={isLiveCard ? 'font-semibold text-primary truncate' : 'font-semibold text-emerald-400 truncate'}>
              {resultText}
            </span>
            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-muted-foreground shrink-0">
              {isLiveCard ? 'Watch' : 'Scorecard'}
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {m.playerOfTheMatchName && (
            <div className="text-[11px] text-muted-foreground flex items-center gap-1 pt-0.5">
              <Trophy className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="truncate">
                POTM: <strong className="text-foreground">{m.playerOfTheMatchName}</strong>
              </span>
            </div>
          )}
        </div>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-10 font-sans">
      <Header />
      <Navigation />
      <MultiMatchLiveBar />

      <main className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-5 space-y-4">
        {/* Title & Export All */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight font-sans">
              Matches Archive
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {currentTournament?.name || 'KAPL 3.0'} • {completedMatches.length} completed,{' '}
              {upcomingFixtures.length} upcoming{liveMatch ? ', 1 live' : ''}
            </p>
          </div>

          {completedMatches.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs font-semibold min-h-[38px]"
              onClick={() => {
                const res = exportAllMatchesToExcel(
                  completedMatches,
                  getTeam,
                  currentTournament?.name || 'KAPL 3.0'
                );
                if (res) toast.success(`Exported ${res.count} match(es) to ${res.fileName}`);
              }}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
              Export All Completed (.xlsx)
            </Button>
          )}
        </div>

        {/* Filters Bar */}
        <Card className="broadcast-card">
          <CardContent className="p-3 sm:p-4 space-y-3">
            {/* Status Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
              {(
                [
                  { id: 'all', label: `All (${(liveMatch ? 1 : 0) + completedMatches.length + upcomingFixtures.length})` },
                  { id: 'live', label: `Live (${liveMatch ? 1 : 0})` },
                  { id: 'completed', label: `Completed (${completedMatches.length})` },
                  { id: 'scheduled', label: `Upcoming (${upcomingFixtures.length})` },
                ] as { id: StatusFilter; label: string }[]
              ).map((item) => (
                <Button
                  key={item.id}
                  type="button"
                  size="sm"
                  variant={statusFilter === item.id ? 'default' : 'outline'}
                  onClick={() => handleStatusChange(item.id)}
                  className="min-h-[38px] text-xs font-bold shrink-0"
                >
                  {item.label}
                </Button>
              ))}
            </div>

            {/* Stage + Team + Search */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-5 flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
                {(
                  [
                    { id: 'all', label: 'All Stages' },
                    { id: 'A', label: 'Group A' },
                    { id: 'B', label: 'Group B' },
                    { id: 'knockout', label: 'Knockouts' },
                  ] as { id: StageFilter; label: string }[]
                ).map((s) => (
                  <Button
                    key={s.id}
                    type="button"
                    size="sm"
                    variant={stageFilter === s.id ? 'secondary' : 'ghost'}
                    onClick={() => setStageFilter(s.id)}
                    className="h-9 text-xs font-semibold shrink-0 px-2.5"
                  >
                    {s.label}
                  </Button>
                ))}
              </div>

              <div className="sm:col-span-3">
                <Select value={teamFilter} onValueChange={setTeamFilter}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="All Teams" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Teams</SelectItem>
                    {tournamentTeams.map((team) => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="sm:col-span-4 relative">
                <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search team or POTM..."
                  className="h-9 pl-8 text-xs"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Live Match Section */}
        {filteredLive && (
          <section className="space-y-2.5">
            <h2 className="text-xs font-black uppercase tracking-wider text-rose-400">
              Live Now
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {renderPlayMatchCard(filteredLive, true)}
            </div>
          </section>
        )}

        {/* Completed Matches Section */}
        {filteredCompleted.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              Completed Matches ({filteredCompleted.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredCompleted.map((m) => renderPlayMatchCard(m, false))}
            </div>
          </section>
        )}

        {/* Upcoming Fixtures Section */}
        {filteredUpcoming.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              Upcoming Fixtures ({filteredUpcoming.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredUpcoming.map((fixture) => {
                const t1 = resolveMatchTeam(getTeam, fixture.team1Id);
                const t2 = resolveMatchTeam(getTeam, fixture.team2Id);
                return (
                  <Card key={fixture.id} className="broadcast-card overflow-hidden">
                    <div className="px-3.5 py-2 border-b border-border/70 bg-muted/30 flex items-center justify-between text-xs">
                      <span className="font-semibold text-muted-foreground">
                        {fixture.matchType !== 'group'
                          ? MATCH_TYPE_LABELS[fixture.matchType]
                          : `Match ${fixture.matchNumber || '?'}`}
                        {fixture.group ? ` • Group ${fixture.group}` : ''}
                      </span>
                      <Badge variant="outline" className="text-[10px] font-bold uppercase text-amber-400 border-amber-500/35">
                        Scheduled
                      </Badge>
                    </div>
                    <CardContent className="p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-sm font-bold text-foreground">
                        <div className="flex items-center gap-2 min-w-0">
                          {t1 && <TeamBadge team={t1} size="sm" showName={false} className="shrink-0" />}
                          <span className="truncate">{t1?.name || fixture.team1Id}</span>
                        </div>
                        <span className="text-xs font-normal text-muted-foreground">vs</span>
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="truncate">{t2?.name || fixture.team2Id}</span>
                          {t2 && <TeamBadge team={t2} size="sm" showName={false} className="shrink-0" />}
                        </div>
                      </div>
                      <div className="pt-2 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-primary" />
                          {fixture.scheduledDate || 'Date TBD'}
                          {fixture.scheduledTime ? ` • ${fixture.scheduledTime}` : ''}
                        </span>
                        {fixture.venue && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {fixture.venue}
                          </span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* Empty State */}
        {!filteredLive && filteredCompleted.length === 0 && filteredUpcoming.length === 0 && (
          <Card className="broadcast-card">
            <CardContent className="py-12 text-center space-y-2">
              <Calendar className="w-8 h-8 mx-auto text-muted-foreground/50" />
              <p className="text-sm font-semibold text-foreground">No matches match your filters</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  handleStatusChange('all');
                  setStageFilter('all');
                  setTeamFilter('all');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
