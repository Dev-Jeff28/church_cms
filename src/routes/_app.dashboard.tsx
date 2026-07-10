import { createFileRoute, Link } from "@tanstack/react-router";
import { branches, contacts, events, givings, attendance, branchById } from "@/lib/seed";
import { useDemo } from "@/lib/demo-context";
import { roleBranchScope } from "@/lib/seed";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, BarChart, Bar, CartesianGrid, Cell } from "recharts";
import { TrendingUp, Users, DollarSign, Calendar as CalIcon, Sparkles } from "lucide-react";
import { BranchChip } from "@/components/AppShell";

export const Route = createFileRoute("/_app/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const { role } = useDemo();
  const scope = roleBranchScope(role);
  const inScope = (bId: string) => scope === "all" || scope.includes(bId);

  const scopedContacts = contacts.filter((c) => inScope(c.homeBranchId) && (role.kind !== "YouthLeader" || c.tags.includes("Youth")));
  const scopedEvents = events.filter((e) => inScope(e.ownerBranchId) || (role.kind === "YouthLeader" && e.type === "YouthMeeting"));
  const scopedGiving = givings.filter((g) => inScope(g.branchId));

  // Attendance last 6 Sundays
  const sundayEvents = scopedEvents.filter((e) => e.type === "SundayService" && !e.id.includes("upcoming") && !e.id.includes("today"));
  const attByWeek: Record<string, number> = {};
  sundayEvents.forEach((e) => {
    const w = e.startDateTime.slice(0, 10);
    const count = attendance.filter((a) => a.eventId === e.id).length;
    attByWeek[w] = (attByWeek[w] || 0) + count;
  });
  const attTrend = Object.entries(attByWeek).sort().map(([date, count]) => ({
    date: new Date(date).toLocaleDateString("en", { month: "short", day: "numeric" }),
    attendance: count,
  }));

  // Giving trend
  const givingByWeek: Record<string, number> = {};
  scopedGiving.forEach((g) => {
    givingByWeek[g.date] = (givingByWeek[g.date] || 0) + g.amount;
  });
  const givingTrend = Object.entries(givingByWeek).sort().map(([date, amount]) => ({
    date: new Date(date).toLocaleDateString("en", { month: "short", day: "numeric" }),
    amount,
  }));

  // Branch comparison (only Main Pastor / Finance)
  const branchStats = branches.map((b) => {
    const bContacts = contacts.filter((c) => c.homeBranchId === b.id).length;
    const bAtt = attendance.filter((a) => a.homeBranchId === b.id).length;
    const bGive = givings.filter((g) => g.branchId === b.id).reduce((s, g) => s + g.amount, 0);
    return { branch: b.name, contacts: bContacts, attendance: bAtt, giving: bGive, color: b.color, id: b.id };
  });

  // Youth meeting cross-branch breakdown (latest)
  const youthEvents = events.filter((e) => e.type === "YouthMeeting" && !e.id.includes("upcoming") && !e.id.includes("today"));
  const latestYouth = youthEvents.sort((a, b) => b.startDateTime.localeCompare(a.startDateTime))[0];
  const youthBreakdown = latestYouth
    ? branches.map((b) => ({
        name: b.name,
        value: attendance.filter((a) => a.eventId === latestYouth.id && a.homeBranchId === b.id).length,
        color: b.color,
      }))
    : [];

  const upcomingWeek = scopedEvents
    .filter((e) => e.startDateTime > new Date().toISOString())
    .sort((a, b) => a.startDateTime.localeCompare(b.startDateTime))
    .slice(0, 6);

  const totalGiving = scopedGiving.reduce((s, g) => s + g.amount, 0);
  const newThisMonth = scopedContacts.filter((c) => c.joinedDate >= "2026-06-01").length;
  const lastWeekAtt = attTrend[attTrend.length - 1]?.attendance || 0;

  return (
    <div className="p-8 space-y-6 max-w-[1600px]">
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-serif font-semibold">Welcome back, {role.name.split(" ").slice(0, 2).join(" ")}</h1>
          <p className="text-muted-foreground mt-1">
            {scope === "all" ? "Network-wide view — all 5 branches" : `Scoped to ${branchById(scope[0]).name}`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Contacts" value={scopedContacts.length} sub={`${newThisMonth} new this month`} />
        <StatCard icon={CalIcon} label="Last Sunday attendance" value={lastWeekAtt} sub="across scope" />
        <StatCard icon={DollarSign} label="Giving (6 wks)" value={`$${totalGiving.toLocaleString()}`} sub="all funds" />
        <StatCard icon={TrendingUp} label="Upcoming this week" value={upcomingWeek.length} sub="events" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Sunday attendance — last 6 weeks</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={attTrend}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid var(--color-border)" }} />
                <Line type="monotone" dataKey="attendance" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex-row items-center justify-between">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent-foreground" />
              Youth Meeting — last week
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-muted-foreground mb-2">Attendees by home branch</div>
            <div className="space-y-2">
              {youthBreakdown.map((b) => (
                <div key={b.name} className="flex items-center gap-3">
                  <div className="w-24 text-xs">{b.name}</div>
                  <div className="flex-1 h-6 bg-secondary rounded overflow-hidden">
                    <div
                      className="h-full flex items-center justify-end pr-2 text-[11px] font-medium text-white"
                      style={{ background: b.color, width: `${Math.max(6, (b.value / Math.max(...youthBreakdown.map((y) => y.value), 1)) * 100)}%` }}
                    >
                      {b.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              Owned by Grace Central. Attendance captured with home-branch per attendee.
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Giving trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={givingTrend}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid var(--color-border)" }} formatter={(v: number) => `$${v.toLocaleString()}`} />
                <Bar dataKey="amount" fill="var(--color-accent)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Upcoming this week</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcomingWeek.map((e) => (
              <Link key={e.id} to="/events/$id" params={{ id: e.id }} className="block px-3 py-2 rounded-lg hover:bg-secondary transition">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-medium truncate">{e.name}</div>
                  <BranchChip branchId={e.ownerBranchId} />
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {new Date(e.startDateTime).toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" })}
                  {" · "}
                  {new Date(e.startDateTime).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}
                </div>
              </Link>
            ))}
            {upcomingWeek.length === 0 && <div className="text-sm text-muted-foreground">No events scheduled.</div>}
          </CardContent>
        </Card>
      </div>

      {(scope === "all") && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-medium">Branch comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={branchStats}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="branch" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid var(--color-border)" }} />
                <Bar dataKey="attendance" radius={[6, 6, 0, 0]}>
                  {branchStats.map((b) => <Cell key={b.id} fill={b.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-5 gap-3 mt-4">
              {branchStats.map((b) => (
                <div key={b.id} className="text-center p-3 rounded-lg bg-secondary/50">
                  <div className="text-xs text-muted-foreground">{b.branch}</div>
                  <div className="text-lg font-semibold">{b.contacts}</div>
                  <div className="text-xs text-muted-foreground">contacts · ${(b.giving / 1000).toFixed(1)}k</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub }: { icon: typeof Users; label: string; value: string | number; sub: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">{label}</div>
            <div className="text-2xl font-serif font-semibold mt-1">{value}</div>
            <div className="text-xs text-muted-foreground mt-1">{sub}</div>
          </div>
          <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <Icon className="w-4 h-4" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
