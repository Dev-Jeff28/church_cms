import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { events, contacts, branches, branchById, roleBranchScope } from "@/lib/seed";
import { useDemo } from "@/lib/demo-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { BranchChip } from "@/components/AppShell";
import { Check, Users, Sparkles } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/_app/checkin")({
  component: CheckinPage,
});

function CheckinPage() {
  const { role } = useDemo();
  const scope = roleBranchScope(role);
  const today = "2026-07-10";
  const todayEvents = events.filter((e) => e.startDateTime.startsWith(today) && (scope === "all" || scope.includes(e.ownerBranchId) || e.type === "YouthMeeting"));
  const [selected, setSelected] = useState<string>(todayEvents[0]?.id || "");
  const ev = todayEvents.find((e) => e.id === selected);

  const [checkedIn, setCheckedIn] = useState<Record<string, string>>({}); // contactId -> home branch chosen
  const [query, setQuery] = useState("");

  const roster = ev ? (
    ev.type === "YouthMeeting"
      ? contacts.filter((c) => c.tags.includes("Youth"))
      : contacts.filter((c) => c.homeBranchId === ev.ownerBranchId)
  ).filter((c) => !query || `${c.firstName} ${c.lastName}`.toLowerCase().includes(query.toLowerCase())) : [];

  return (
    <div className="p-8 space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-serif font-semibold">Check-In</h1>
        <p className="text-muted-foreground mt-1">Kiosk-style — big tap targets. Prototype: taps are simulated.</p>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-wrap gap-3 items-center">
          <div className="text-xs text-muted-foreground uppercase tracking-wider">Today's events</div>
          {todayEvents.map((e) => (
            <button
              key={e.id}
              onClick={() => { setSelected(e.id); setCheckedIn({}); }}
              className={`px-3 py-2 rounded-lg text-sm border transition ${selected === e.id ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary/40"}`}
            >
              {e.name}
              {e.type === "YouthMeeting" && <Sparkles className="w-3 h-3 inline ml-1.5" />}
            </button>
          ))}
        </CardContent>
      </Card>

      {ev && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <CardTitle className="text-xl">{ev.name}</CardTitle>
                <div className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                  <BranchChip branchId={ev.ownerBranchId} />
                  {new Date(ev.startDateTime).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })} · {ev.location}
                </div>
              </div>
              <Badge variant="secondary" className="text-base px-3 py-1.5">
                <Users className="w-4 h-4 mr-1.5" /> {Object.keys(checkedIn).length} checked in
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search attendee…" className="mb-4 h-12 text-base" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {roster.slice(0, 24).map((c) => {
                const done = checkedIn[c.id];
                return (
                  <div key={c.id} className={`p-4 rounded-xl border transition ${done ? "border-accent bg-accent/10" : "border-border"}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-medium">{c.firstName} {c.lastName}</div>
                        <div className="text-xs text-muted-foreground">Home: {branchById(c.homeBranchId).name}</div>
                      </div>
                      {done ? (
                        <div className="flex items-center gap-2 text-accent-foreground font-medium text-sm">
                          <Check className="w-4 h-4" /> In
                        </div>
                      ) : ev.type === "YouthMeeting" ? (
                        <Select onValueChange={(v) => setCheckedIn((prev) => ({ ...prev, [c.id]: v }))}>
                          <SelectTrigger className="w-40 h-11"><SelectValue placeholder="Confirm home & check in" /></SelectTrigger>
                          <SelectContent>
                            {branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Button size="lg" className="h-11" onClick={() => setCheckedIn((prev) => ({ ...prev, [c.id]: c.homeBranchId }))}>
                          Check in
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            {ev.type === "YouthMeeting" && (
              <div className="mt-4 text-xs text-muted-foreground p-3 rounded-lg bg-accent/5 border border-accent/20">
                <Sparkles className="w-3 h-3 inline mr-1" />
                Youth Meeting requires confirming each attendee's home branch so cross-branch attendance stays accurate.
              </div>
            )}
          </CardContent>
        </Card>
      )}
      {!ev && <p className="text-sm text-muted-foreground">No events scheduled for today in your scope.</p>}
    </div>
  );
}
