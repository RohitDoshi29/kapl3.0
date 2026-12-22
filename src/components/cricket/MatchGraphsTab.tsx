import { Match, Team } from '@/lib/cricketTypes';
import { computeMatchChartsData } from '@/lib/matchAnalytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';

interface MatchGraphsTabProps {
  match: Match;
  team1: Team;
  team2: Team;
}

interface CustomDotProps {
  cx?: number;
  cy?: number;
  payload?: { inn1Wicket?: boolean; inn2Wicket?: boolean };
  seriesKey: 'inn1Wicket' | 'inn2Wicket';
  strokeColor: string;
}

function WicketDot({ cx, cy, payload, seriesKey, strokeColor }: CustomDotProps) {
  if (cx === undefined || cy === undefined || !payload) return null;
  if (!payload[seriesKey]) {
    return <circle cx={cx} cy={cy} r={2.5} fill={strokeColor} />;
  }
  return (
    <circle
      cx={cx}
      cy={cy}
      r={5}
      fill="hsl(var(--destructive))"
      stroke="hsl(var(--card))"
      strokeWidth={1.5}
    />
  );
}

export function MatchGraphsTab({ match, team1, team2 }: MatchGraphsTabProps) {
  const data = computeMatchChartsData(match, team1, team2);
  const hasAnyBalls =
    Boolean(match.innings1?.overs?.some((o) => o.balls.length > 0)) ||
    Boolean(match.innings2?.overs?.some((o) => o.balls.length > 0));

  if (!hasAnyBalls) {
    return (
      <Card className="broadcast-card">
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          Manhattan, Worm, and boundary comparison charts appear once deliveries are recorded.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 font-sans">
      {/* Worm Chart (Cumulative Score Progression) */}
      <Card className="broadcast-card overflow-hidden">
        <CardHeader className="p-3.5 sm:p-4 border-b border-border/80 bg-muted/30 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm font-bold flex items-center gap-2 font-sans">
            <TrendingUp className="w-4 h-4 text-primary shrink-0" />
            <span>Worm Chart — Cumulative Score</span>
          </CardTitle>
          <span className="text-[11px] text-muted-foreground">Red dot = wicket over</span>
        </CardHeader>
        <CardContent className="p-3 sm:p-4">
          <div className="h-[240px] sm:h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.worm} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" opacity={0.5} />
                <XAxis
                  dataKey="overLabel"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--popover))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '8px',
                    color: 'hsl(var(--foreground))',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="inn1Total"
                  name={data.inn1TeamLabel}
                  stroke="hsl(var(--primary))"
                  strokeWidth={2.5}
                  connectNulls={false}
                  dot={(props) => (
                    <WicketDot
                      key={`inn1-${props.index}`}
                      cx={props.cx}
                      cy={props.cy}
                      payload={props.payload}
                      seriesKey="inn1Wicket"
                      strokeColor="hsl(var(--primary))"
                    />
                  )}
                />
                {match.innings2 && (
                  <Line
                    type="monotone"
                    dataKey="inn2Total"
                    name={data.inn2TeamLabel}
                    stroke="hsl(var(--secondary))"
                    strokeWidth={2.5}
                    connectNulls={false}
                    dot={(props) => (
                      <WicketDot
                        key={`inn2-${props.index}`}
                        cx={props.cx}
                        cy={props.cy}
                        payload={props.payload}
                        seriesKey="inn2Wicket"
                        strokeColor="hsl(var(--secondary))"
                      />
                    )}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Manhattan Chart (Runs per Over) */}
      <Card className="broadcast-card overflow-hidden">
        <CardHeader className="p-3.5 sm:p-4 border-b border-border/80 bg-muted/30">
          <CardTitle className="text-sm font-bold flex items-center gap-2 font-sans">
            <BarChart3 className="w-4 h-4 text-primary shrink-0" />
            <span>Manhattan — Runs per Over</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 sm:p-4">
          <div className="h-[240px] sm:h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.manhattan} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" opacity={0.5} />
                <XAxis
                  dataKey="overLabel"
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                  axisLine={{ stroke: 'hsl(var(--border))' }}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--popover))',
                    borderColor: 'hsl(var(--border))',
                    borderRadius: '8px',
                    color: 'hsl(var(--foreground))',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="inn1Runs"
                  name={data.inn1TeamLabel}
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                />
                {match.innings2 && (
                  <Bar
                    dataKey="inn2Runs"
                    name={data.inn2TeamLabel}
                    fill="hsl(var(--secondary))"
                    radius={[4, 4, 0, 0]}
                  />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Head-to-Head Scoring Comparison */}
      <Card className="broadcast-card overflow-hidden">
        <CardHeader className="p-3.5 sm:p-4 border-b border-border/80 bg-muted/30 flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm font-bold font-sans">Team Comparison</CardTitle>
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1.5 text-foreground">
              <span className="w-2.5 h-2.5 rounded-sm bg-primary" />
              {data.inn1TeamLabel}
            </span>
            {match.innings2 && (
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <span className="w-2.5 h-2.5 rounded-sm bg-secondary" />
                {data.inn2TeamLabel}
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-3.5 sm:p-4 space-y-3.5 tabular-nums">
          {data.breakdown.map((row) => {
            const total = Math.max(1, row.inn1 + row.inn2);
            const leftPct = match.innings2 ? (row.inn1 / total) * 100 : 100;
            const rightPct = match.innings2 ? (row.inn2 / total) * 100 : 0;

            return (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-foreground font-bold w-10">{row.inn1}</span>
                  <span className="text-muted-foreground text-[11px] uppercase tracking-wider">
                    {row.label}
                  </span>
                  <span className="text-foreground font-bold w-10 text-right">
                    {match.innings2 ? row.inn2 : '-'}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full overflow-hidden flex bg-muted border border-border/50">
                  <div
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${leftPct}%` }}
                  />
                  {match.innings2 && (
                    <div
                      className="h-full bg-secondary transition-all duration-300"
                      style={{ width: `${rightPct}%` }}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
