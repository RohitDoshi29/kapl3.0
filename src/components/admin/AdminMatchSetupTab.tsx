import { useState, useEffect } from 'react';
import { useCricketStore } from '@/hooks/useCricketStore';
import { useTournament } from '@/contexts/TournamentContext';
import { TournamentSwitcher } from '@/components/cricket/TournamentSwitcher';
import { TeamBadge } from '@/components/cricket/TeamBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { PlayCircle, AlertCircle, Trophy, Users, UserCheck, Trash2 } from 'lucide-react';
import { MatchType, MATCH_TYPE_LABELS, MatchFixture, MatchCarryover } from '@/lib/cricketTypes';
import { detectWomensSeriesCarryover } from '@/lib/matchAnalytics';
import { MATCH_CONSTANTS } from '@/lib/matchConstants';
import { Badge } from '@/components/ui/badge';
import { MatchFixturesCalendar } from '@/components/cricket/MatchFixturesCalendar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface AdminMatchSetupTabProps {
  onNavigateToScorer: () => void;
  preselectedFixture?: MatchFixture | null;
  onClearPreselectedFixture?: () => void;
}

export default function AdminMatchSetupTab({ 
  onNavigateToScorer,
  preselectedFixture,
  onClearPreselectedFixture
}: AdminMatchSetupTabProps) {
  const { activeTournamentId, currentTournament } = useTournament();
  const { getTeamsByGroup, getTeam, startMatch, abandonMatch, matchState, teams, matchHistory } = useCricketStore(activeTournamentId);
  const isWomens = activeTournamentId === 'kapl-3-womens';
  const [selectedFixture, setSelectedFixture] = useState<MatchFixture | null>(preselectedFixture || null);
  const [carryoverTeamId, setCarryoverTeamId] = useState<string>('');
  const [carryoverRuns, setCarryoverRuns] = useState<number>(0);
  const [carryoverSourceMatchId, setCarryoverSourceMatchId] = useState<string | undefined>(undefined);
  const [detectedSeriesLeg, setDetectedSeriesLeg] = useState<1 | 2>(1);
  const [selectedGroup, setSelectedGroup] = useState<'A' | 'B'>('A');
  const [team1Id, setTeam1Id] = useState<string>('');
  const [team2Id, setTeam2Id] = useState<string>('');
  const [tossWinner, setTossWinner] = useState<'team1' | 'team2' | ''>('');
  const [tossDecision, setTossDecision] = useState<'bat' | 'bowl' | ''>('');
  const [matchType, setMatchType] = useState<'group' | 'knockout'>('group');
  const [knockoutType, setKnockoutType] = useState<'semi_final_1' | 'semi_final_2' | 'final'>('semi_final_1');
  const [knockoutTeam1Id, setKnockoutTeam1Id] = useState<string>('');
  const [knockoutTeam2Id, setKnockoutTeam2Id] = useState<string>('');
  const [knockoutTossWinner, setKnockoutTossWinner] = useState<'team1' | 'team2' | ''>('');
  const [knockoutTossDecision, setKnockoutTossDecision] = useState<'bat' | 'bowl' | ''>('');
  
  // Playing squad selection (up to MAX 8 players)
  const [team1PlayingPlayers, setTeam1PlayingPlayers] = useState<string[]>([]);
  const [team2PlayingPlayers, setTeam2PlayingPlayers] = useState<string[]>([]);
  const [knockoutTeam1PlayingPlayers, setKnockoutTeam1PlayingPlayers] = useState<string[]>([]);
  const [knockoutTeam2PlayingPlayers, setKnockoutTeam2PlayingPlayers] = useState<string[]>([]);

  const sliceDefaultPlayingPlayers = (id: string) =>
    (getTeam(id)?.players || []).slice(0, MATCH_CONSTANTS.PLAYING_PLAYERS).map(p => p.id);

  const isValidPlayingSquad = (count: number) =>
    count >= MATCH_CONSTANTS.MIN_PLAYING_PLAYERS && count <= MATCH_CONSTANTS.PLAYING_PLAYERS;

  const updatePlayingList = (prev: string[], playerId: string) => {
    if (prev.includes(playerId)) {
      return prev.filter(id => id !== playerId);
    }
    if (prev.length >= MATCH_CONSTANTS.PLAYING_PLAYERS) {
      toast.error(`Maximum ${MATCH_CONSTANTS.PLAYING_PLAYERS} playing players allowed`);
      return prev;
    }
    return [...prev, playerId];
  };

  const tournamentTeams = teams.filter(t => (t.tournamentId || 'kapl-3-mens') === activeTournamentId);
  // Women's teams sit in Group A and Group B respectively, so expose both teams in Leg 1 / Group dropdowns
  const groupTeams = isWomens ? tournamentTeams : getTeamsByGroup(selectedGroup, activeTournamentId);
  const team1 = team1Id ? getTeam(team1Id) : null;
  const team2 = team2Id ? getTeam(team2Id) : null;
  const knockoutTeam1 = knockoutTeam1Id ? getTeam(knockoutTeam1Id) : null;
  const knockoutTeam2 = knockoutTeam2Id ? getTeam(knockoutTeam2Id) : null;

  // Auto-detect Match 1 lead for Women's 2-match carryover format
  useEffect(() => {
    if (!isWomens) {
      setCarryoverTeamId('');
      setCarryoverRuns(0);
      setCarryoverSourceMatchId(undefined);
      setDetectedSeriesLeg(1);
      return;
    }

    const activeT1 = matchType === 'knockout' ? knockoutTeam1Id : team1Id;
    const activeT2 = matchType === 'knockout' ? knockoutTeam2Id : team2Id;
    if (!activeT1 || !activeT2 || activeT1 === activeT2) return;

    const detected = detectWomensSeriesCarryover(matchHistory, activeT1, activeT2, activeTournamentId);
    setDetectedSeriesLeg(detected.seriesLeg);
    setCarryoverSourceMatchId(detected.suggestedCarryover?.sourceMatchId);
    if (detected.suggestedCarryover && detected.suggestedCarryover.runs > 0) {
      setCarryoverTeamId(detected.suggestedCarryover.teamId);
      setCarryoverRuns(detected.suggestedCarryover.runs);
    } else {
      setCarryoverTeamId(activeT1);
      setCarryoverRuns(0);
    }
  }, [isWomens, matchType, team1Id, team2Id, knockoutTeam1Id, knockoutTeam2Id, matchHistory, activeTournamentId]);

  const handleSelectFixture = (fixture: MatchFixture) => {
    setSelectedFixture(fixture);
    const t1 = getTeam(fixture.team1Id);
    const t2 = getTeam(fixture.team2Id);

    if (fixture.matchType === 'group') {
      setMatchType('group');
      if (fixture.group) setSelectedGroup(fixture.group);
      setTeam1Id(fixture.team1Id);
      setTeam2Id(fixture.team2Id);
      setTossWinner('');
      setTossDecision('');
      if (t1) setTeam1PlayingPlayers(t1.players.slice(0, MATCH_CONSTANTS.PLAYING_PLAYERS).map(p => p.id));
      if (t2) setTeam2PlayingPlayers(t2.players.slice(0, MATCH_CONSTANTS.PLAYING_PLAYERS).map(p => p.id));
    } else {
      setMatchType('knockout');
      setKnockoutType(fixture.matchType as 'semi_final_1' | 'semi_final_2' | 'final');
      setKnockoutTeam1Id(fixture.team1Id);
      setKnockoutTeam2Id(fixture.team2Id);
      setKnockoutTossWinner('');
      setKnockoutTossDecision('');
      if (t1) setKnockoutTeam1PlayingPlayers(t1.players.slice(0, MATCH_CONSTANTS.PLAYING_PLAYERS).map(p => p.id));
      if (t2) setKnockoutTeam2PlayingPlayers(t2.players.slice(0, MATCH_CONSTANTS.PLAYING_PLAYERS).map(p => p.id));
    }

    toast.success(`Loaded fixture: ${t1?.name || fixture.team1Id} vs ${t2?.name || fixture.team2Id}`);
    const elem = document.getElementById('match-setup-form');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (preselectedFixture) {
      handleSelectFixture(preselectedFixture);
    }
  }, [preselectedFixture]);

  const handleGroupChange = (group: 'A' | 'B') => {
    setSelectedGroup(group);
    setTeam1Id('');
    setTeam2Id('');
    setTossWinner('');
    setTossDecision('');
    setTeam1PlayingPlayers([]);
    setTeam2PlayingPlayers([]);
  };

  const handleTeam1Change = (id: string) => {
    setTeam1Id(id);
    setTossWinner('');
    setTossDecision('');
    setTeam1PlayingPlayers(sliceDefaultPlayingPlayers(id));
  };

  const handleTeam2Change = (id: string) => {
    setTeam2Id(id);
    setTossWinner('');
    setTossDecision('');
    setTeam2PlayingPlayers(sliceDefaultPlayingPlayers(id));
  };

  const togglePlayer = (playerId: string, teamSide: 'team1' | 'team2', isKnockout: boolean) => {
    const updater = (prev: string[]) => updatePlayingList(prev, playerId);
    if (isKnockout) {
      if (teamSide === 'team1') setKnockoutTeam1PlayingPlayers(updater);
      else setKnockoutTeam2PlayingPlayers(updater);
    } else {
      if (teamSide === 'team1') setTeam1PlayingPlayers(updater);
      else setTeam2PlayingPlayers(updater);
    }
  };

  // Determine batting order based on toss
  const getBattingOrder = (t1Id: string, t2Id: string, winner: 'team1' | 'team2', decision: 'bat' | 'bowl') => {
    const battingFirst = decision === 'bat' ? winner : (winner === 'team1' ? 'team2' : 'team1');
    if (battingFirst === 'team1') {
      return { battingTeamId: t1Id, bowlingTeamId: t2Id };
    }
    return { battingTeamId: t2Id, bowlingTeamId: t1Id };
  };

  const handleStartGroupMatch = async () => {
    if (!team1Id || !team2Id) {
      toast.error('Please select both teams');
      return;
    }
    if (team1Id === team2Id) {
      toast.error('Please select different teams');
      return;
    }
    if (!tossWinner || !tossDecision) {
      toast.error('Please complete toss details');
      return;
    }
    if (!isValidPlayingSquad(team1PlayingPlayers.length)) {
      toast.error(`Please select ${MATCH_CONSTANTS.MIN_PLAYING_PLAYERS} to ${MATCH_CONSTANTS.PLAYING_PLAYERS} playing players for ${team1?.name}`);
      return;
    }
    if (!isValidPlayingSquad(team2PlayingPlayers.length)) {
      toast.error(`Please select ${MATCH_CONSTANTS.MIN_PLAYING_PLAYERS} to ${MATCH_CONSTANTS.PLAYING_PLAYERS} playing players for ${team2?.name}`);
      return;
    }
    const { battingTeamId, bowlingTeamId } = getBattingOrder(team1Id, team2Id, tossWinner, tossDecision);
    const playingPlayers = {
      [team1Id]: team1PlayingPlayers,
      [team2Id]: team2PlayingPlayers,
    };
    const carryoverPayload: MatchCarryover | null =
      isWomens && carryoverRuns > 0 && carryoverTeamId
        ? {
            teamId: carryoverTeamId,
            runs: Math.round(carryoverRuns),
            sourceMatchId: carryoverSourceMatchId,
            seriesLeg: detectedSeriesLeg,
          }
        : null;
    await startMatch(
      selectedGroup,
      battingTeamId,
      bowlingTeamId,
      'group',
      playingPlayers,
      activeTournamentId,
      selectedFixture?.id,
      carryoverPayload,
      isWomens ? detectedSeriesLeg : undefined
    );
    toast.success('Group match started!');
    setSelectedFixture(null);
    onClearPreselectedFixture?.();
    onNavigateToScorer();
  };

  const handleStartKnockoutMatch = async () => {
    if (!knockoutTeam1Id || !knockoutTeam2Id) {
      toast.error('Please select both teams');
      return;
    }
    if (knockoutTeam1Id === knockoutTeam2Id) {
      toast.error('Please select different teams');
      return;
    }
    if (!knockoutTossWinner || !knockoutTossDecision) {
      toast.error('Please complete toss details');
      return;
    }
    if (!isValidPlayingSquad(knockoutTeam1PlayingPlayers.length)) {
      toast.error(`Please select ${MATCH_CONSTANTS.MIN_PLAYING_PLAYERS} to ${MATCH_CONSTANTS.PLAYING_PLAYERS} playing players for ${knockoutTeam1?.name}`);
      return;
    }
    if (!isValidPlayingSquad(knockoutTeam2PlayingPlayers.length)) {
      toast.error(`Please select ${MATCH_CONSTANTS.MIN_PLAYING_PLAYERS} to ${MATCH_CONSTANTS.PLAYING_PLAYERS} playing players for ${knockoutTeam2?.name}`);
      return;
    }
    const { battingTeamId, bowlingTeamId } = getBattingOrder(knockoutTeam1Id, knockoutTeam2Id, knockoutTossWinner, knockoutTossDecision);
    const playingPlayers = {
      [knockoutTeam1Id]: knockoutTeam1PlayingPlayers,
      [knockoutTeam2Id]: knockoutTeam2PlayingPlayers,
    };
    const carryoverPayload: MatchCarryover | null =
      isWomens && carryoverRuns > 0 && carryoverTeamId
        ? {
            teamId: carryoverTeamId,
            runs: Math.round(carryoverRuns),
            sourceMatchId: carryoverSourceMatchId,
            seriesLeg: detectedSeriesLeg,
          }
        : null;
    // Use 'A' as default group for knockout matches
    await startMatch(
      'A',
      battingTeamId,
      bowlingTeamId,
      knockoutType,
      playingPlayers,
      activeTournamentId,
      selectedFixture?.id,
      carryoverPayload,
      isWomens ? (knockoutType === 'final' ? 2 : detectedSeriesLeg) : undefined
    );
    toast.success(`${MATCH_TYPE_LABELS[knockoutType]} started!`);
    setSelectedFixture(null);
    onClearPreselectedFixture?.();
    onNavigateToScorer();
  };

  const hasActiveMatch = !!matchState.currentMatch;

  const renderWomensCarryoverBox = (t1: NonNullable<typeof team1>, t2: NonNullable<typeof team2>) => {
    if (!isWomens) return null;
    return (
      <div className="space-y-3 p-4 rounded-lg border border-pink-500/40 bg-pink-500/5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold text-foreground">
            Women&apos;s Series Carryover
          </p>
          <Badge variant="outline" className="text-[10px] font-bold">
            {detectedSeriesLeg === 2 ? 'Leg 2 / Decider' : 'Leg 1'}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground">
          {carryoverSourceMatchId
            ? 'Auto-detected from Match 1 run difference. You can override the team or set runs to 0 before starting.'
            : 'No completed Match 1 found yet (default 0 runs). You can set manual carryover runs if needed.'}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Team Starting With Lead</Label>
            <Select value={carryoverTeamId || t1.id} onValueChange={setCarryoverTeamId}>
              <SelectTrigger className="h-9 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={t1.id}>{t1.name}</SelectItem>
                <SelectItem value={t2.id}>{t2.name}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Starting Carryover Runs</Label>
            <Input
              type="number"
              min={0}
              max={200}
              value={carryoverRuns}
              onChange={(e) => setCarryoverRuns(Math.max(0, Number(e.target.value) || 0))}
              className="h-9 text-xs"
            />
          </div>
        </div>
      </div>
    );
  };

  const renderPlayerSelection = (team: typeof team1, selectedPlayers: string[], teamSide: 'team1' | 'team2', isKnockout: boolean) => {
    if (!team) return null;
    
    return (
      <div className="space-y-2 p-3 rounded-lg border bg-muted/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4" />
            <Label className="text-sm font-medium">{team.name} - Playing Squad (Max {MATCH_CONSTANTS.PLAYING_PLAYERS})</Label>
          </div>
          <Badge variant={isValidPlayingSquad(selectedPlayers.length) ? "default" : "destructive"}>
            {selectedPlayers.length}/{MATCH_CONSTANTS.PLAYING_PLAYERS} max
          </Badge>
        </div>
        {team.players.length > MATCH_CONSTANTS.PLAYING_PLAYERS && (
          <p className="text-xs text-muted-foreground">
            Squad has {team.players.length} players — choose up to {MATCH_CONSTANTS.PLAYING_PLAYERS} playing players.
          </p>
        )}
        <div className="grid grid-cols-2 gap-2 mt-2">
          {team.players.map((player) => (
            <div key={player.id} className="flex items-center space-x-2">
              <Checkbox
                id={`${isKnockout ? 'ko-' : ''}${teamSide}-${player.id}`}
                checked={selectedPlayers.includes(player.id)}
                onCheckedChange={() => togglePlayer(player.id, teamSide, isKnockout)}
              />
              <label
                htmlFor={`${isKnockout ? 'ko-' : ''}${teamSide}-${player.id}`}
                className="text-sm cursor-pointer"
              >
                {player.name}
              </label>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (hasActiveMatch) {
    const activeMatch = matchState.currentMatch!;
    const activeTeam1 = getTeam(activeMatch.team1Id);
    const activeTeam2 = getTeam(activeMatch.team2Id);

    return (
      <div className="max-w-md mx-auto space-y-4">
        {/* Tournament Division Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-card/80 border border-white/10 rounded-2xl p-2.5 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Tournament Division:</span>
            <Badge variant="gold" className="text-xs font-bold">
              {currentTournament?.name || 'KAPL 3.0'}
            </Badge>
          </div>
          <TournamentSwitcher size="sm" />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-500">
              <AlertCircle className="w-5 h-5" />
              Match In Progress ({currentTournament?.name || 'KAPL 3.0'})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              There's already an active match. End the current match before starting a new one.
            </p>
            <div className="text-center text-sm text-muted-foreground mb-2">
              {MATCH_TYPE_LABELS[activeMatch.matchType || 'group']}
            </div>
            <div className="text-center text-xs text-muted-foreground">
              {MATCH_CONSTANTS.MAX_OVERS} Overs | {MATCH_CONSTANTS.MAX_WICKETS} Wickets Max
            </div>
            <div className="flex items-center justify-center gap-4 py-4">
              {activeTeam1 && <TeamBadge team={activeTeam1} size="md" />}
              <span className="text-xl font-bold">vs</span>
              {activeTeam2 && <TeamBadge team={activeTeam2} size="md" />}
            </div>
            <div className="grid gap-2">
              <Button className="w-full" onClick={onNavigateToScorer}>
                Go to Scorer
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full gap-2 font-bold">
                    <Trash2 className="w-4 h-4" />
                    Discard / Remove This Match
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Discard Match in Progress?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will immediately remove this match ({activeTeam1?.name || 'Team 1'} vs {activeTeam2?.name || 'Team 2'}) without saving it to points table or match history. You can then start a fresh match immediately.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={async () => {
                        await abandonMatch();
                        toast.success('Match in progress has been removed');
                      }}
                      className="bg-destructive hover:bg-destructive/90 text-white font-bold"
                    >
                      Yes, Discard Match
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Tournament Division Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-card/80 border border-white/10 rounded-2xl p-2.5 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Tournament Division:</span>
          <Badge variant="gold" className="text-xs font-bold">
            {currentTournament?.name || 'KAPL 3.0'}
          </Badge>
        </div>
        <TournamentSwitcher size="sm" />
      </div>

      {/* Tournament Fixtures & Quick Launcher */}
      <MatchFixturesCalendar onSelectFixtureForScoring={handleSelectFixture} isAdminView={true} />

      <Card id="match-setup-form" className="max-w-lg mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>New Match Setup</span>
            <Badge variant="outline">{MATCH_CONSTANTS.MAX_OVERS} Overs | {MATCH_CONSTANTS.MAX_WICKETS} Wickets</Badge>
          </CardTitle>
        </CardHeader>
        {selectedFixture && (
          <div className="mx-6 mb-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-black text-amber-400">🎯 Linked Fixture:</span>
              <span className="font-bold text-foreground">
                Match {selectedFixture.matchNumber || ''} • {team1?.name || selectedFixture.team1Id} vs {team2?.name || selectedFixture.team2Id}
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedFixture(null);
                onClearPreselectedFixture?.();
              }}
              className="h-6 text-[11px] px-2 text-muted-foreground hover:text-foreground"
            >
              Clear
            </Button>
          </div>
        )}
        <CardContent className="space-y-6">
          <Tabs value={matchType} onValueChange={(v) => setMatchType(v as 'group' | 'knockout')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="group" className="gap-2">
                <Users className="w-4 h-4" />
                Group Stage
              </TabsTrigger>
              <TabsTrigger value="knockout" className="gap-2">
                <Trophy className="w-4 h-4" />
                Knockout
              </TabsTrigger>
            </TabsList>

            {/* Group Stage Tab */}
            <TabsContent value="group" className="space-y-4 mt-6">
              {/* Group Selection */}
              <div className="space-y-2">
                <Label>Select Group</Label>
                <Select value={selectedGroup} onValueChange={(v) => handleGroupChange(v as 'A' | 'B')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">Group A</SelectItem>
                    <SelectItem value="B">Group B</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Team 1 */}
              <div className="space-y-2">
                <Label>Team 1</Label>
                <Select value={team1Id} onValueChange={handleTeam1Change}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    {groupTeams.map((team) => (
                      <SelectItem key={team.id} value={team.id} disabled={team.id === team2Id}>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: `hsl(${team.primaryColor})` }}
                          />
                          {team.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Team 1 Player Selection */}
              {team1 && renderPlayerSelection(team1, team1PlayingPlayers, 'team1', false)}

              {/* Team 2 */}
              <div className="space-y-2">
                <Label>Team 2</Label>
                <Select value={team2Id} onValueChange={handleTeam2Change}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    {groupTeams.map((team) => (
                      <SelectItem key={team.id} value={team.id} disabled={team.id === team1Id}>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: `hsl(${team.primaryColor})` }}
                          />
                          {team.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Team 2 Player Selection */}
              {team2 && renderPlayerSelection(team2, team2PlayingPlayers, 'team2', false)}

              {/* Toss Section */}
              {team1 && team2 && (
                <div className="space-y-4 p-4 rounded-lg border bg-muted/30">
                  <p className="text-sm font-medium text-center">Toss Details</p>
                  <div className="space-y-2">
                    <Label>Who won the toss?</Label>
                    <Select value={tossWinner} onValueChange={(v) => setTossWinner(v as 'team1' | 'team2')}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select toss winner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="team1">
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: `hsl(${team1.primaryColor})` }} />
                            {team1.name}
                          </div>
                        </SelectItem>
                        <SelectItem value="team2">
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: `hsl(${team2.primaryColor})` }} />
                            {team2.name}
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {tossWinner && (
                    <div className="space-y-2">
                      <Label>{tossWinner === 'team1' ? team1.name : team2.name} elected to?</Label>
                      <Select value={tossDecision} onValueChange={(v) => setTossDecision(v as 'bat' | 'bowl')}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select decision" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bat">Bat First</SelectItem>
                          <SelectItem value="bowl">Bowl First</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {tossWinner && tossDecision && (
                    <p className="text-sm text-center text-muted-foreground">
                      {tossDecision === 'bat' 
                        ? (tossWinner === 'team1' ? team1.name : team2.name) 
                        : (tossWinner === 'team1' ? team2.name : team1.name)
                      } will bat first
                    </p>
                  )}
                </div>
              )}

              {/* Women's Series Carryover */}
              {team1 && team2 && renderWomensCarryoverBox(team1, team2)}

              {/* Preview */}
              {team1 && team2 && (
                <div className="py-4 border-t">
                  <p className="text-sm text-muted-foreground mb-3 text-center">Match Preview</p>
                  <div className="flex items-center justify-center gap-4">
                    <TeamBadge team={team1} size="md" />
                    <span className="text-xl font-bold text-primary">vs</span>
                    <TeamBadge team={team2} size="md" />
                  </div>
                </div>
              )}

              <Button
                className="w-full h-12 gap-2"
                onClick={handleStartGroupMatch}
                disabled={
                  !team1Id || 
                  !team2Id || 
                  team1Id === team2Id || 
                  !tossWinner || 
                  !tossDecision ||
                  !isValidPlayingSquad(team1PlayingPlayers.length) ||
                  !isValidPlayingSquad(team2PlayingPlayers.length)
                }
              >
                <PlayCircle className="w-5 h-5" />
                Start Group Match
              </Button>
            </TabsContent>

            {/* Knockout Tab */}
            <TabsContent value="knockout" className="space-y-4 mt-6">
              {/* Match Type Selection */}
              <div className="space-y-2">
                <Label>Match Type</Label>
                <Select value={knockoutType} onValueChange={(v) => setKnockoutType(v as 'semi_final_1' | 'semi_final_2' | 'final')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="semi_final_1">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-amber-500" />
                        Semi Final 1
                      </div>
                    </SelectItem>
                    <SelectItem value="semi_final_2">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-amber-500" />
                        Semi Final 2
                      </div>
                    </SelectItem>
                    <SelectItem value="final">
                      <div className="flex items-center gap-2">
                        <Trophy className="w-4 h-4 text-yellow-500" />
                        Final
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Team 1 (from active tournament teams) */}
              <div className="space-y-2">
                <Label>Team 1</Label>
                <Select value={knockoutTeam1Id} onValueChange={(v) => { setKnockoutTeam1Id(v); setKnockoutTossWinner(''); setKnockoutTossDecision(''); setKnockoutTeam1PlayingPlayers(sliceDefaultPlayingPlayers(v)); }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    {tournamentTeams.map((team) => (
                      <SelectItem key={team.id} value={team.id} disabled={team.id === knockoutTeam2Id}>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: `hsl(${team.primaryColor})` }}
                          />
                          {team.name}
                          <span className="text-xs text-muted-foreground">(Group {team.group})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Knockout Team 1 Player Selection */}
              {knockoutTeam1 && renderPlayerSelection(knockoutTeam1, knockoutTeam1PlayingPlayers, 'team1', true)}

              {/* Team 2 */}
              <div className="space-y-2">
                <Label>Team 2</Label>
                <Select value={knockoutTeam2Id} onValueChange={(v) => { setKnockoutTeam2Id(v); setKnockoutTossWinner(''); setKnockoutTossDecision(''); setKnockoutTeam2PlayingPlayers(sliceDefaultPlayingPlayers(v)); }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    {tournamentTeams.map((team) => (
                      <SelectItem key={team.id} value={team.id} disabled={team.id === knockoutTeam1Id}>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded-full"
                            style={{ backgroundColor: `hsl(${team.primaryColor})` }}
                          />
                          {team.name}
                          <span className="text-xs text-muted-foreground">(Group {team.group})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Knockout Team 2 Player Selection */}
              {knockoutTeam2 && renderPlayerSelection(knockoutTeam2, knockoutTeam2PlayingPlayers, 'team2', true)}

              {/* Toss Section for Knockout */}
              {knockoutTeam1 && knockoutTeam2 && (
                <div className="space-y-4 p-4 rounded-lg border bg-muted/30">
                  <p className="text-sm font-medium text-center">Toss Details</p>
                  <div className="space-y-2">
                    <Label>Who won the toss?</Label>
                    <Select value={knockoutTossWinner} onValueChange={(v) => setKnockoutTossWinner(v as 'team1' | 'team2')}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select toss winner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="team1">
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: `hsl(${knockoutTeam1.primaryColor})` }} />
                            {knockoutTeam1.name}
                          </div>
                        </SelectItem>
                        <SelectItem value="team2">
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: `hsl(${knockoutTeam2.primaryColor})` }} />
                            {knockoutTeam2.name}
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {knockoutTossWinner && (
                    <div className="space-y-2">
                      <Label>{knockoutTossWinner === 'team1' ? knockoutTeam1.name : knockoutTeam2.name} elected to?</Label>
                      <Select value={knockoutTossDecision} onValueChange={(v) => setKnockoutTossDecision(v as 'bat' | 'bowl')}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select decision" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bat">Bat First</SelectItem>
                          <SelectItem value="bowl">Bowl First</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {knockoutTossWinner && knockoutTossDecision && (
                    <p className="text-sm text-center text-muted-foreground">
                      {knockoutTossDecision === 'bat' 
                        ? (knockoutTossWinner === 'team1' ? knockoutTeam1.name : knockoutTeam2.name) 
                        : (knockoutTossWinner === 'team1' ? knockoutTeam2.name : knockoutTeam1.name)
                      } will bat first
                    </p>
                  )}
                </div>
              )}

              {/* Women's Series Carryover */}
              {knockoutTeam1 && knockoutTeam2 && renderWomensCarryoverBox(knockoutTeam1, knockoutTeam2)}

              {/* Preview */}
              {knockoutTeam1 && knockoutTeam2 && (
                <div className="py-4 border-t">
                  <p className="text-sm text-muted-foreground mb-1 text-center">
                    {MATCH_TYPE_LABELS[knockoutType]}
                  </p>
                  <div className="flex items-center justify-center gap-4 mt-3">
                    <TeamBadge team={knockoutTeam1} size="md" />
                    <span className="text-xl font-bold text-primary">vs</span>
                    <TeamBadge team={knockoutTeam2} size="md" />
                  </div>
                </div>
              )}

              <Button
                className="w-full h-12 gap-2"
                onClick={handleStartKnockoutMatch}
                disabled={
                  !knockoutTeam1Id || 
                  !knockoutTeam2Id || 
                  knockoutTeam1Id === knockoutTeam2Id || 
                  !knockoutTossWinner || 
                  !knockoutTossDecision ||
                  !isValidPlayingSquad(knockoutTeam1PlayingPlayers.length) ||
                  !isValidPlayingSquad(knockoutTeam2PlayingPlayers.length)
                }
              >
                <Trophy className="w-5 h-5" />
                Start {MATCH_TYPE_LABELS[knockoutType]}
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
