import { createFileRoute } from "@tanstack/react-router";
import { branches, contacts, attendance, givings, events, roleBranchScope, branchById } from "@/lib/seed";
import { useDemo } from "@/lib/demo-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LineChart, Line, Legend } from "recharts";
import { AlertCircle } from "lucide-react";

export const Route = createFileRoute("/_app/reports")({
  component: ReportsPage,
});

function ReportsPage() {
  const { role } = useDemo();
  const scope = roleBranchScope(role);
  const isMain = role.kind === "MainPastor";
  const isYouthLeader = role.kind === "YouthLeader";

  // Branch comparison (Main Pastor only)
  const branchStats = branches.map((b) => ({
    branch: b.name,
    id: b.id,
    color: b.color,
    contacts: contacts.filter((c) => c.homeBranchId === b.id).length,
    attendance: attendance.filter((a) => a.homeBranchId === b.id).length,
    giving: givings.filter((g) => g.branchId === b.id).reduce((s, g) => s + g.amount, 0),
    youth: contacts.filter((c) => c.homeBranchId === b.id && c.tags.includes("Youth")).length,
  }));

  // Membership growth per branch (weekly cumulative attendance as a proxy)
  const weeks = Array.from(new Set(events.filter((e) => e.type === "SundayService" && !e.id.includes("upcoming") && !e.id.includes("today")).map((e) => e.startDateTime.slice(0, 10)))).sort();
  const growth = weeks.map((w) => {
    const row: Record<string, number | string> = { date: new Date(w).toLocaleDateString("en", { month: "short", day: "numeric" }) };
    branches.forEach((b) => {
      const wEvent = events.find((e) => e.type === "SundayService" && e.ownerBranchId === b.id && e.startDateTime.startsWith(w));
      row[b.name] = wEvent ? attendance.filter((a) => a.eventId === wEvent.id).length : 0;
    });
    return row;
  });

  // Single-branch report for Branch Pastor
  const myBranchId = scope !== "all" ? scope[0] : null;
  const myStats = myBranchId ? branchStats.find((s) => s.id === myBranchId) : null;

  return (
    <div className="p-8 space-y-6 max-w-[1600px]">
      <div>
        <h1 className="text-3xl font-serif font-semibold">Reports</h1>
        <p className="text-muted-foreground mt-1">Insights scoped to your role.</p>
      </div>

      {isMain && (
        <>
          <Card>
            <CardHeader className="pb-2"><CardTitle className="text-base">Branch comparison — Sunday attendance (6 wks)</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={growth}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid var(--color-border)" }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {branches.map((b) => <Line key={b.id} type="monotone" dataKey={b.name} stroke={b.color} strokeWidth={2} dot={{ r: 3 }} />)}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Giving by branch</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={branchStats}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="branch" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} />
                    <Bar dataKey="giving" radius={[6, 6, 0, 0]}>
                      {branchStats.map((b) => <Cell key={b.id} fill={b.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2"><CardTitle className="text-base">Membership by branch</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={branchStats}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis dataKey="branch" fontSize={12} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="contacts" radius={[6, 6, 0, 0]}>
                      {branchStats.map((b) => <Cell key={b.id} fill={b.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {(isMain || isYouthLeader) && (
        <Card className="border-accent/40">
          <CardHeader className="pb-2"><CardTitle className="text-base">Ministry: Youth across all branches</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={branchStats}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="branch" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="youth" fill="var(--color-accent)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 text-sm text-muted-foreground">
              Total youth: <span className="font-semibold text-foreground">{branchStats.reduce((s, b) => s + b.youth, 0)}</span> across all 5 branches.
            </div>
          </CardContent>
        </Card>
      )}

      {myStats && !isMain && (
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">{branchById(myStats.id).name} — operational summary</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Stat label="Contacts" value={myStats.contacts} />
            <Stat label="Attendance (6 wks)" value={myStats.attendance} />
            <Stat label="Giving (6 wks)" value={`$${myStats.giving.toLocaleString()}`} />
            <Stat label="Youth" value={myStats.youth} />
          </CardContent>
        </Card>
      )}

      {!isMain && !isYouthLeader && !myStats && (
        <Card>
          <CardContent className="p-6 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">This role doesn't have report access.</span>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="p-4 rounded-lg bg-secondary/40">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-2xl font-serif font-semibold mt-1">{value}</div>
    </div>
  );
}
