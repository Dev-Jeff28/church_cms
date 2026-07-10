import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { events, branches, eventSeries, roleBranchScope } from "@/lib/seed";
import { useDemo } from "@/lib/demo-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BranchChip } from "@/components/AppShell";
import { Calendar, MapPin } from "lucide-react";

export const Route = createFileRoute("/_app/events")({
  component: EventsPage,
});

const typeLabels: Record<string, string> = {
  SundayService: "Sunday Service",
  MidweekPrayer: "Midweek Prayer",
  CellGroup: "Cell Group",
  YouthMeeting: "Youth Meeting",
  SundaySchool: "Sunday School",
};

function EventsPage() {
  const { role } = useDemo();
  const scope = roleBranchScope(role);
  const [branchF, setBranchF] = useState<string>("all");
  const [typeF, setTypeF] = useState<string>("all");

  const inScope = (bId: string, isYouth: boolean) => {
    if (role.kind === "YouthLeader") return isYouth;
    return scope === "all" || scope.includes(bId);
  };

  const filtered = useMemo(() => {
    return events
      .filter((e) => inScope(e.ownerBranchId, e.type === "YouthMeeting"))
      .filter((e) => branchF === "all" || e.ownerBranchId === branchF)
      .filter((e) => typeF === "all" || e.type === typeF)
      .filter((e) => !e.id.includes("today"))
      .sort((a, b) => a.startDateTime.localeCompare(b.startDateTime));
  }, [branchF, typeF, role.kind, scope]);

  const cellGroups = eventSeries.filter((s) => s.type === "CellGroup" && (scope === "all" || scope.includes(s.ownerBranchId)));
  const byBranch = branches.map((b) => ({ branch: b, groups: cellGroups.filter((g) => g.ownerBranchId === b.id) })).filter((x) => x.groups.length > 0);

  return (
    <div className="p-8 space-y-6 max-w-[1600px]">
      <div>
        <h1 className="text-3xl font-serif font-semibold">Events</h1>
        <p className="text-muted-foreground mt-1">All gatherings across your scope.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <FilterChip active={typeF === "all"} onClick={() => setTypeF("all")}>All types</FilterChip>
        {Object.entries(typeLabels).map(([k, v]) => (
          <FilterChip key={k} active={typeF === k} onClick={() => setTypeF(k)}>{v}</FilterChip>
        ))}
        <div className="w-px h-6 bg-border mx-1 self-center" />
        <FilterChip active={branchF === "all"} onClick={() => setBranchF("all")}>All branches</FilterChip>
        {branches.map((b) => (
          <FilterChip key={b.id} active={branchF === b.id} onClick={() => setBranchF(b.id)}>
            <span className="w-2 h-2 rounded-full inline-block mr-1.5" style={{ background: b.color }} />
            {b.name}
          </FilterChip>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Schedule</h2>
          {filtered.map((e) => (
            <Link key={e.id} to="/events/$id" params={{ id: e.id }}>
              <Card className="hover:border-primary/40 transition">
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 text-center">
                      <div className="text-xs text-muted-foreground uppercase">{new Date(e.startDateTime).toLocaleDateString("en", { month: "short" })}</div>
                      <div className="text-2xl font-serif font-semibold">{new Date(e.startDateTime).getDate()}</div>
                    </div>
                    <div>
                      <div className="font-medium">{e.name}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(e.startDateTime).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}</span>
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{e.location}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">{typeLabels[e.type]}</Badge>
                    <BranchChip branchId={e.ownerBranchId} />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
          {filtered.length === 0 && <div className="text-sm text-muted-foreground p-8 text-center">No events match your filters.</div>}
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Cell Groups</h2>
          {byBranch.map(({ branch, groups }) => (
            <Card key={branch.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: branch.color }} />
                  {branch.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5">
                {groups.map((g) => (
                  <div key={g.id} className="text-sm py-1.5 border-b border-border/40 last:border-0">
                    <div className="font-medium">{g.name}</div>
                    <div className="text-xs text-muted-foreground">{g.recurrenceRule} · {g.defaultLocation}</div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
        active ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground border-border hover:border-primary/40"
      }`}
    >
      {children}
    </button>
  );
}
