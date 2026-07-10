import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { eventById, attendance, branches, contactById } from "@/lib/seed";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BranchChip } from "@/components/AppShell";
import { ArrowLeft, Calendar, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_app/events/$id")({
  component: EventDetail,
  notFoundComponent: () => <div className="p-8">Event not found. <Link to="/events" className="text-primary underline">Back</Link></div>,
});

function EventDetail() {
  const { id } = Route.useParams();
  const ev = eventById(id);
  if (!ev) throw notFound();

  const attendees = attendance.filter((a) => a.eventId === ev.id);
  const isYouth = ev.type === "YouthMeeting";
  const byBranch = branches.map((b) => ({
    branch: b,
    count: attendees.filter((a) => a.homeBranchId === b.id).length,
  }));
  const max = Math.max(...byBranch.map((b) => b.count), 1);

  return (
    <div className="p-8 space-y-6 max-w-5xl">
      <Link to="/events" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Back to events
      </Link>

      <div>
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="secondary">{ev.type}</Badge>
          <BranchChip branchId={ev.ownerBranchId} />
          {isYouth && <Badge variant="outline" className="border-accent/40 text-accent-foreground bg-accent/10">Cross-branch</Badge>}
        </div>
        <h1 className="text-3xl font-serif font-semibold">{ev.name}</h1>
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{new Date(ev.startDateTime).toLocaleString("en", { dateStyle: "full", timeStyle: "short" })}</span>
          <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{ev.location}</span>
          <span className="flex items-center gap-1"><Users className="w-4 h-4" />Capacity {ev.capacity}</span>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardHeader className="pb-2"><CardTitle className="text-base">Attendance {isYouth && "by home branch"}</CardTitle></CardHeader>
          <CardContent>
            {isYouth ? (
              <div className="space-y-3">
                <div className="text-sm text-muted-foreground">{attendees.length} attendees, drawn from all 5 branches.</div>
                {byBranch.map((b) => (
                  <div key={b.branch.id} className="flex items-center gap-3">
                    <div className="w-28 text-sm">{b.branch.name}</div>
                    <div className="flex-1 h-7 bg-secondary rounded overflow-hidden">
                      <div className="h-full flex items-center justify-end pr-2 text-xs font-medium text-white" style={{ background: b.branch.color, width: `${Math.max(6, (b.count / max) * 100)}%` }}>
                        {b.count}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm">
                <div className="text-2xl font-serif font-semibold mb-2">{attendees.length}</div>
                <div className="text-muted-foreground">checked in</div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Recent check-ins</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-1.5 max-h-80 overflow-auto">
            {attendees.slice(0, 15).map((a) => {
              const c = contactById(a.contactId);
              return c ? (
                <Link key={a.id} to="/contacts/$id" params={{ id: c.id }} className="flex justify-between py-1 hover:text-primary">
                  <span>{c.firstName} {c.lastName}</span>
                  <span className="text-xs text-muted-foreground">{a.method}</span>
                </Link>
              ) : null;
            })}
            {attendees.length === 0 && <p className="text-muted-foreground">No check-ins yet.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
