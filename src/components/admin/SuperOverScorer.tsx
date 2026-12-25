import { useCricketStore } from '@/hooks/useCricketStore';
import { useTournament } from '@/contexts/TournamentContext';
import { TeamBadge } from '@/components/cricket/TeamBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Target, User, RefreshCw, Trophy, Zap, Undo2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { MATCH_CONSTANTS } from '@/lib/matchConstants';
import { resolveMatchTeam } from '@/lib/matchAnalytics';

interface SuperOverScorerProps {
  onEndMatch: () => void;
}

export default function SuperOverScorer({ onEndMatch }: SuperOverScorerProps) {
  const { activeTournamentId, currentTournament } = useTournament();
  const {
    matchState,
    getTeam,
    getPlayingPlayers,
    addSuperOverBall,
    selectSuperOverBatsman,
    selectSuperOverBowler,
    switchSuperOverInnings,
    startSuperOver,
    endSuperOver,
    undoLastAction,
  } = useCricketStore(activeTournamentId);

  const match = matchState.currentMatch;
  const superOver = match?.superOver;

  if (!match || !superOver) return null;

  const team1 = resolveMatchTeam(getTeam, match.team1Id);
  const team2 = resolveMatchTeam(getTeam, match.team2Id);

  const so1BatTeam = superOver.innings1
    ? resolveMatchTeam(getTeam, superOver.innings1.battingTeamId)
    : team1;
  const so2BatTeam = superOver.innings2
    ? resolveMatchTeam(getTeam, superOver.innings2.battingTeamId)
    : so1BatTeam?.id === team1?.id
    ? team2
    : team1;

  const currentInnings = superOver.currentInnings === 1 ? superOver.innings1 : superOver.innings2;
  const battingTeam = superOver.currentInnings === 1 ? so1BatTeam : so2BatTeam;
  const bowlingTeam = superOver.currentInnings === 1 ? so2BatTeam : so1BatTeam;

  const battingPlayingPlayers = battingTeam ? getPlayingPlayers(battingTeam.id) : [];
  const bowlingPlayingPlayers = bowlingTeam ? getPlayingPlayers(bowlingTeam.id) : [];

  const getFilteredPlayers = (team: typeof battingTeam, playerIds: string[]) => {
    if (!team) return [];
    if (playerIds.length === 0) return team.players || [];
    return (team.players || []).filter((p) => playerIds.includes(p.id));
  };

  const target =
    superOver.currentInnings === 2 && superOver.innings1
      ? superOver.innings1.runs + 1
      : null;
  const runsNeeded = target && currentInnings ? target - currentInnings.runs : null;

  const isInningsComplete = Boolean(
    currentInnings &&
      (currentInnings.currentOver >= MATCH_CONSTANTS.SUPER_OVER_OVERS ||
        currentInnings.wickets >= MATCH_CONSTANTS.SUPER_OVER_WICKETS)
  );

  const so1Runs = superOver.innings1?.runs || 0;
  const so2Runs = superOver.innings2?.runs || 0;
  const isSoFinished =
    superOver.currentInnings === 2 && (isInningsComplete || superOver.completed);
  const isSoTied = isSoFinished && so1Runs === so2Runs;

  const canUndo = matchState.lastAction?.type === 'addSuperOverBall';

  const handleAddBall = (runs: number, isWicket = false, isWide = false, isNoBall = false) => {
    if (!currentInnings?.currentBatsmanId || !currentInnings?.currentBowlerId) {
      toast.error('Please select striker and bowler first');
      return;
    }
    if (isInningsComplete || superOver.completed) {
      toast.error('Innings complete! Switch innings, replay, or finalize.');
      return;
    }
    addSuperOverBall(runs, isWicket, isWide, isNoBall);
  };

  const handleEndSuperOver = async () => {
    await endSuperOver();
    onEndMatch();
  };

  if (!team1 || !team2 || !so1BatTeam || !so2BatTeam || !currentInnings || !battingTeam || !bowlingTeam) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Super Over Header */}
      <Card className="bg-gradient-to-r from-primary/15 to-amber-500/10 border-primary">
        <CardContent className="p-4 flex flex-col items-center gap-1.5">
          <div className="flex items-center justify-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            <span className="text-xl font-black text-primary tracking-tight">SUPER OVER</span>
            <Badge variant="outline" className="text-[10px] font-bold">
              {currentTournament?.name || 'KAPL 3.0'}
            </Badge>
          </div>
          <div className="text-center text-xs sm:text-sm text-muted-foreground">
            {MATCH_CONSTANTS.SUPER_OVER_OVERS} over | {MATCH_CONSTANTS.SUPER_OVER_WICKETS} wickets each
          </div>
        </CardContent>
      </Card>

      {/* Super Over Score Display */}
      <div className="grid grid-cols-2 gap-4">
        <Card className={superOver.currentInnings === 1 ? 'ring-2 ring-primary' : ''}>
          <CardContent className="p-4 text-center">
            <TeamBadge team={so1BatTeam} size="sm" />
            <div className="text-3xl font-bold mt-2 tabular-nums">
              {superOver.innings1?.runs || 0}/{superOver.innings1?.wickets || 0}
            </div>
            <div className="text-xs text-muted-foreground tabular-nums">
              ({superOver.innings1?.currentOver || 0}.{superOver.innings1?.currentBall || 0} ov)
            </div>
            {superOver.currentInnings === 1 && <Badge className="mt-2">Batting</Badge>}
          </CardContent>
        </Card>

        <Card className={superOver.currentInnings === 2 ? 'ring-2 ring-primary' : ''}>
          <CardContent className="p-4 text-center">
            <TeamBadge team={so2BatTeam} size="sm" />
            <div className="text-3xl font-bold mt-2 tabular-nums">
              {superOver.innings2?.runs || 0}/{superOver.innings2?.wickets || 0}
            </div>
            <div className="text-xs text-muted-foreground tabular-nums">
              ({superOver.innings2?.currentOver || 0}.{superOver.innings2?.currentBall || 0} ov)
            </div>
            {superOver.currentInnings === 2 && <Badge className="mt-2">Batting</Badge>}
            {superOver.currentInnings === 1 && !superOver.innings2 && (
              <div className="text-xs text-muted-foreground mt-2">Yet to bat</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Target Display */}
      {target !== null && (
        <Card className="bg-primary/10 border-primary/40">
          <CardContent className="p-3 text-center">
            <div className="flex items-center justify-center gap-2 text-sm tabular-nums">
              <Target className="w-4 h-4 text-primary" />
              <span className="font-bold">Target: {target}</span>
              <span className="text-muted-foreground">
                {runsNeeded !== null && runsNeeded <= 0
                  ? '(Target reached!)'
                  : `(Need ${runsNeeded} from ${Math.max(0, 6 - (currentInnings.currentBall || 0))} balls)`}
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Batsman & Bowler Selection */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 font-sans">
              <User className="w-4 h-4" />
              Batting — {battingTeam.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Striker</label>
              <Select
                value={currentInnings.currentBatsmanId || ''}
                onValueChange={(value) => selectSuperOverBatsman(value, true)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select striker" />
                </SelectTrigger>
                <SelectContent>
                  {getFilteredPlayers(battingTeam, battingPlayingPlayers).map((player) => {
                    const stats = currentInnings.batterStats[player.id];
                    const isOut = stats?.isOut;
                    const isNonStriker = player.id === currentInnings.nonStrikerBatsmanId;
                    return (
                      <SelectItem
                        key={player.id}
                        value={player.id}
                        disabled={isOut || isNonStriker}
                      >
                        {player.name} {isOut ? '(OUT)' : isNonStriker ? '(Non-striker)' : ''}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Non-Striker</label>
              <Select
                value={currentInnings.nonStrikerBatsmanId || ''}
                onValueChange={(value) => selectSuperOverBatsman(value, false)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select non-striker" />
                </SelectTrigger>
                <SelectContent>
                  {getFilteredPlayers(battingTeam, battingPlayingPlayers).map((player) => {
                    const stats = currentInnings.batterStats[player.id];
                    const isOut = stats?.isOut;
                    const isStriker = player.id === currentInnings.currentBatsmanId;
                    return (
                      <SelectItem
                        key={player.id}
                        value={player.id}
                        disabled={isOut || isStriker}
                      >
                        {player.name} {isOut ? '(OUT)' : isStriker ? '(Striker)' : ''}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2 font-sans">
              <User className="w-4 h-4" />
              Bowling — {bowlingTeam.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Bowler</label>
              <Select
                value={currentInnings.currentBowlerId || ''}
                onValueChange={(value) => selectSuperOverBowler(value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select bowler" />
                </SelectTrigger>
                <SelectContent>
                  {getFilteredPlayers(bowlingTeam, bowlingPlayingPlayers).map((player) => (
                    <SelectItem key={player.id} value={player.id}>
                      {player.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scoring Buttons */}
      <Card>
        <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base font-sans">Super Over Scoring</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={undoLastAction}
            disabled={!canUndo}
            className="h-8 gap-1.5 text-xs font-semibold"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo Ball
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-7 gap-2">
            {[-2, -1, 0, 1, 2, 3].map((runs) => (
              <Button
                key={runs}
                variant="outline"
                className="h-12 text-lg font-bold"
                onClick={() => handleAddBall(runs)}
                disabled={
                  !currentInnings.currentBatsmanId ||
                  !currentInnings.currentBowlerId ||
                  isInningsComplete ||
                  superOver.completed
                }
              >
                {runs}
              </Button>
            ))}
            <Button
              className="h-12 text-lg font-bold bg-cricket-four hover:bg-cricket-four/90 text-white"
              onClick={() => handleAddBall(4)}
              disabled={
                !currentInnings.currentBatsmanId ||
                !currentInnings.currentBowlerId ||
                isInningsComplete ||
                superOver.completed
              }
            >
              4
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Button
              className="h-12 text-lg font-bold bg-cricket-six hover:bg-cricket-six/90 text-black"
              onClick={() => handleAddBall(6)}
              disabled={
                !currentInnings.currentBatsmanId ||
                !currentInnings.currentBowlerId ||
                isInningsComplete ||
                superOver.completed
              }
            >
              6
            </Button>
            <Button
              className="h-12 font-bold bg-cricket-extra text-black hover:bg-cricket-extra/90"
              onClick={() => handleAddBall(1, false, true, false)}
              disabled={
                !currentInnings.currentBatsmanId ||
                !currentInnings.currentBowlerId ||
                isInningsComplete ||
                superOver.completed
              }
            >
              Wide (+1)
            </Button>
            <Button
              className="h-12 font-bold bg-cricket-extra text-black hover:bg-cricket-extra/90"
              onClick={() => handleAddBall(0, false, false, true)}
              disabled={
                !currentInnings.currentBatsmanId ||
                !currentInnings.currentBowlerId ||
                isInningsComplete ||
                superOver.completed
              }
            >
              No Ball (+1)
            </Button>
          </div>

          <Button
            variant="destructive"
            className="w-full h-14 text-xl font-bold"
            onClick={() => handleAddBall(0, true)}
            disabled={
              !currentInnings.currentBatsmanId ||
              !currentInnings.currentBowlerId ||
              isInningsComplete ||
              superOver.completed
            }
          >
            OUT / WICKET
          </Button>
        </CardContent>
      </Card>

      {/* Ball Display */}
      {currentInnings.overs[0]?.balls && currentInnings.overs[0].balls.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex gap-2 flex-wrap justify-center tabular-nums">
              {currentInnings.overs[0].balls.map((ball) => {
                const label = ball.isWicket
                  ? 'W'
                  : ball.isWide
                  ? `${ball.runs}Wd`
                  : ball.isNoBall
                  ? `${ball.runs}Nb`
                  : ball.runs.toString();
                const cls = ball.isWicket
                  ? 'bg-destructive text-destructive-foreground'
                  : ball.runs === 6 && !ball.isExtra
                  ? 'bg-amber-500 text-black'
                  : ball.runs === 4 && !ball.isExtra
                  ? 'bg-emerald-600 text-white'
                  : 'bg-muted text-foreground';
                return (
                  <div
                    key={ball.id}
                    className={`min-w-10 h-10 px-2 rounded-full flex items-center justify-center font-bold text-sm ${cls}`}
                  >
                    {label}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Actions */}
      <Card>
        <CardContent className="p-4 space-y-3">
          {superOver.currentInnings === 1 && isInningsComplete && (
            <Button
              variant="secondary"
              className="w-full h-12 gap-2 font-bold"
              onClick={switchSuperOverInnings}
            >
              <RefreshCw className="w-5 h-5" />
              Switch to {so2BatTeam.name} Batting
            </Button>
          )}

          {isSoTied && (
            <div className="space-y-2 p-3 rounded-xl border border-amber-500/40 bg-amber-500/10">
              <p className="text-sm font-bold text-center text-foreground">
                Super Over also tied ({so1Runs} - {so2Runs})! Start another Super Over:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  className="font-bold"
                  onClick={() => startSuperOver(so1BatTeam.id)}
                >
                  <Zap className="w-4 h-4 mr-1.5 text-primary" />
                  {so1BatTeam.name} Bats First
                </Button>
                <Button
                  variant="outline"
                  className="font-bold"
                  onClick={() => startSuperOver(so2BatTeam.id)}
                >
                  <Zap className="w-4 h-4 mr-1.5 text-primary" />
                  {so2BatTeam.name} Bats First
                </Button>
              </div>
            </div>
          )}

          {isSoFinished && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button className="w-full h-12 gap-2 font-bold">
                  <Trophy className="w-5 h-5" />
                  {isSoTied ? 'End Match as Tie' : 'End Super Over & Proceed to POTM'}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Finalize Super Over?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {so1BatTeam.name}: {so1Runs}/{superOver.innings1?.wickets || 0}
                    <br />
                    {so2BatTeam.name}: {so2Runs}/{superOver.innings2?.wickets || 0}
                    <br />
                    <br />
                    {so1Runs > so2Runs
                      ? `${so1BatTeam.name} wins via Super Over!`
                      : so2Runs > so1Runs
                      ? `${so2BatTeam.name} wins via Super Over!`
                      : 'Super Over ended tied!'}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleEndSuperOver}>
                    Finalize &amp; Continue
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
