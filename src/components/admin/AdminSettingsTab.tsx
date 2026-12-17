import { useState } from 'react';
import { useCricketStore } from '@/hooks/useCricketStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { toast } from 'sonner';
import { RefreshCcw, Trash2, Database, History, FileSpreadsheet, ShieldCheck, Download } from 'lucide-react';
import { useTournament } from '@/contexts/TournamentContext';
import { ExportRegistrationsDialog } from '@/components/cricket/ExportRegistrationsDialog';
import { exportMatchToExcel, exportAllMatchesToExcel, getStoredMatchExcelRecords } from '@/lib/exportMatchToExcel';
import { DEFAULT_TEAMS, DEFAULT_WOMENS_TEAMS } from '@/lib/cricketTypes';

export default function AdminSettingsTab() {
  const { matchHistory, resetSeason, resetEverything, teams, getTeam } = useCricketStore();
  const { currentTournament } = useTournament();
  const [isResetting, setIsResetting] = useState(false);

  const handleResetSeason = async () => {
    try {
      await resetSeason();
      toast.success('Season reset! Match history cleared.');
    } catch (e: any) {
      toast.error('Failed to reset season: ' + (e?.message || e));
    }
  };

  const handleResetEverything = async () => {
    setIsResetting(true);
    try {
      await resetEverything();
      toast.success('All data permanently deleted! Players, match records, and squads have been reset to zero.');
    } catch (err: any) {
      toast.error('Failed to reset all data: ' + (err?.message || err));
    } finally {
      setIsResetting(false);
    }
  };

  // Calculate storage usage
  const getStorageSize = () => {
    let total = 0;
    for (const key in localStorage) {
      if (key.startsWith('kapl_')) {
        total += localStorage.getItem(key)?.length || 0;
      }
    }
    return (total / 1024).toFixed(2);
  };

  const completedList = matchHistory.filter(m => m.status === 'completed');
  const completedMatches = completedList.length;
  const archivedExcelRecords = getStoredMatchExcelRecords();

  const resolveAnyTeam = (id: string) =>
    getTeam(id) || DEFAULT_TEAMS.find(t => t.id === id) || DEFAULT_WOMENS_TEAMS.find(t => t.id === id);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold">Settings & Data</h2>

      {/* Player Registration Vault & Excel Backup */}
      <Card className="border-emerald-500/30 bg-emerald-500/5 shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-emerald-400">
              <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
              Player Registration Vault & Backup
            </CardTitle>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              PROTECTED
            </span>
          </div>
          <CardDescription>
            Export all registered players to Excel spreadsheet (.xlsx) or formatted text/CSV. Player registrations in the vault are permanently retained and will never be deleted.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ExportRegistrationsDialog
            trigger={
              <Button className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 text-white font-bold gap-2 text-xs sm:text-sm h-10 rounded-xl shadow-md">
                <FileSpreadsheet className="w-4 h-4" />
                Open Registration Vault (Excel & Text Export)
              </Button>
            }
          />
        </CardContent>
      </Card>

      {/* Completed Matches Excel Archive */}
      <Card className="border-amber-500/30 bg-amber-500/5 shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-amber-400">
              <FileSpreadsheet className="w-5 h-5 text-amber-400" />
              Match Scorecards Excel Archive
            </CardTitle>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
              {completedMatches} match{completedMatches === 1 ? '' : 'es'}
            </span>
          </div>
          <CardDescription>
            Every completed match automatically exports and stores a detailed Excel workbook (Summary, Batting, Bowling, Fall of Wickets, Ball-by-Ball, Player Summary, and Super Over).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={completedMatches === 0}
              onClick={() => {
                const res = exportAllMatchesToExcel(completedList, resolveAnyTeam, currentTournament?.name || 'KAPL 3.0');
                if (res) toast.success(`Exported ${res.count} match(es) to ${res.fileName}`);
              }}
              className="bg-amber-600 hover:bg-amber-500 text-white font-bold gap-2 text-xs sm:text-sm h-10 rounded-xl shadow-md"
            >
              <Download className="w-4 h-4" />
              Export All Completed Matches (.xlsx)
            </Button>
          </div>
          {archivedExcelRecords.length > 0 && (
            <div className="text-xs text-muted-foreground space-y-1 pt-1">
              <p className="font-semibold text-foreground">
                Recent Auto-Archived Exports ({archivedExcelRecords.length}):
              </p>
              <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                {archivedExcelRecords.slice(0, 6).map((rec) => {
                  const matchedObj = completedList.find(m => m.id === rec.matchId);
                  return (
                    <div key={rec.matchId} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-background/60 border border-border/60">
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">{rec.fileName}</p>
                        <p className="text-[11px] text-muted-foreground truncate">{rec.resultText}</p>
                      </div>
                      {matchedObj && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 px-2 text-xs shrink-0 gap-1"
                          onClick={() => {
                            const t1 = resolveAnyTeam(matchedObj.team1Id);
                            const t2 = resolveAnyTeam(matchedObj.team2Id);
                            if (t1 && t2) {
                              const r = exportMatchToExcel(matchedObj, t1, t2);
                              toast.success(`Downloaded ${r.fileName}`);
                            }
                          }}
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Storage Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Storage Information
          </CardTitle>
          <CardDescription>Current data usage in browser storage</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="p-3 rounded-lg bg-muted">
              <p className="text-muted-foreground">Teams</p>
              <p className="text-2xl font-bold">{teams.length}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted">
              <p className="text-muted-foreground">Matches Played</p>
              <p className="text-2xl font-bold">{completedMatches}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted col-span-2">
              <p className="text-muted-foreground">Storage Used</p>
              <p className="text-2xl font-bold">{getStorageSize()} KB</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reset Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCcw className="w-5 h-5" />
            Reset Options
          </CardTitle>
          <CardDescription>Reset data for new season or fresh start</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Reset Season */}
          <div className="flex items-center justify-between p-4 rounded-lg border">
            <div>
              <h4 className="font-medium flex items-center gap-2">
                <History className="w-4 h-4" />
                Reset Season
              </h4>
              <p className="text-sm text-muted-foreground">
                Clears match history and current match. Keeps teams, logos, and players.
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline">Reset Season</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset Season?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will clear all match history ({completedMatches} matches) and the current match.
                    Team names, logos, colors, and players will be preserved.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleResetSeason}>
                    Reset Season
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          {/* Reset Everything */}
          <div className="flex items-center justify-between p-4 rounded-lg border border-destructive/50">
            <div>
              <h4 className="font-medium flex items-center gap-2 text-destructive">
                <Trash2 className="w-4 h-4" />
                Reset Everything
              </h4>
              <p className="text-sm text-muted-foreground">
                Deletes ALL data including teams, players, logos, and match history.
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">Reset All</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset Everything?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete ALL data:
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>All team customizations (names, logos, colors)</li>
                      <li>All player information and photos</li>
                      <li>All match history ({completedMatches} matches)</li>
                      <li>Current match progress</li>
                    </ul>
                    <span className="block mt-2 font-medium">This cannot be undone!</span>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleResetEverything}
                    disabled={isResetting}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {isResetting ? 'Deleting Everything...' : 'Delete Everything'}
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
