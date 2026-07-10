import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { contactById, attendance, events, givings, careInteractions, statusHistory, contactById as byId } from "@/lib/seed";
import { useDemo } from "@/lib/demo-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BranchChip } from "@/components/AppShell";
import { ArrowLeft, Mail, Phone, MapPin, Cake, Sparkles, Lock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_app/contacts/$id")({
  component: ContactDetail,
  notFoundComponent: () => (
    <div className="p-8"><p>Contact not found. <Link to="/contacts" className="text-primary underline">Back</Link></p></div>
  ),
});

function ContactDetail() {
  const { id } = Route.useParams();
  const { role } = useDemo();
  const contact = contactById(id);
  if (!contact) throw notFound();

  const isYouth = contact.tags.includes("Youth");
  const canSeeCare = role.kind === "MainPastor" || (role.kind === "BranchPastor" && role.branchId === contact.homeBranchId);

  const myAttendance = attendance.filter((a) => a.contactId === contact.id);
  const myGiving = givings.filter((g) => g.contactId === contact.id);
  const myCare = careInteractions.filter((c) => c.contactId === contact.id);
  const myStatus = statusHistory.filter((s) => s.contactId === contact.id);

  const youthEvents = events.filter((e) => e.type === "YouthMeeting");
  const youthAttendance = myAttendance.filter((a) => youthEvents.some((e) => e.id === a.eventId));

  return (
    <div className="p-8 space-y-6 max-w-5xl">
      <Link to="/contacts" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="w-4 h-4" /> Back to directory
      </Link>

      <div className="flex items-start gap-6">
        <div className="w-20 h-20 rounded-full bg-primary/15 text-primary flex items-center justify-center font-serif text-2xl font-semibold">
          {contact.firstName[0]}{contact.lastName[0]}
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-serif font-semibold">{contact.firstName} {contact.lastName}</h1>
          <div className="flex flex-wrap gap-2 mt-2">
            <BranchChip branchId={contact.homeBranchId} />
            <Badge variant="secondary">{contact.primaryStatus}</Badge>
            {contact.contactType.map((t) => <Badge key={t} variant="outline">{t}</Badge>)}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="md:col-span-1">
          <CardHeader className="pb-2"><CardTitle className="text-base">Contact</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Line icon={Mail}>{contact.email}</Line>
            <Line icon={Phone}>{contact.phone}</Line>
            <Line icon={MapPin}>{contact.address}</Line>
            <Line icon={Cake}>{new Date(contact.dateOfBirth).toLocaleDateString()}</Line>
          </CardContent>
        </Card>

        {isYouth && (
          <Card className="md:col-span-2 border-accent/40 bg-accent/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent-foreground" /> Youth Ministry
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <div>Home branch: <BranchChip branchId={contact.homeBranchId} /></div>
              <div>Youth Meeting attendance: <span className="font-semibold">{youthAttendance.length}</span> of last {youthEvents.length}</div>
              <div className="text-xs text-muted-foreground">Travels to Grace Central for cross-branch Youth Meeting.</div>
            </CardContent>
          </Card>
        )}

        <Card className="md:col-span-3">
          <CardHeader className="pb-2"><CardTitle className="text-base">Attendance history</CardTitle></CardHeader>
          <CardContent>
            {myAttendance.length === 0 ? <p className="text-sm text-muted-foreground">No attendance records.</p> : (
              <div className="space-y-1.5 max-h-64 overflow-auto">
                {myAttendance.slice(0, 20).map((a) => {
                  const e = events.find((ev) => ev.id === a.eventId);
                  return (
                    <div key={a.id} className="flex justify-between text-sm py-1.5 border-b border-border/40">
                      <span>{e?.name || "Event"}</span>
                      <span className="text-muted-foreground">{new Date(a.checkedInAt).toLocaleDateString()}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader className="pb-2"><CardTitle className="text-base">Giving history</CardTitle></CardHeader>
          <CardContent>
            {myGiving.length === 0 ? <p className="text-sm text-muted-foreground">No giving on file.</p> : (
              <div className="space-y-1.5">
                {myGiving.map((g) => (
                  <div key={g.id} className="flex justify-between text-sm py-1.5 border-b border-border/40">
                    <span>{g.fund}</span>
                    <span className="font-medium">${g.amount.toLocaleString()}</span>
                    <span className="text-muted-foreground text-xs">{g.date}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">Status history</CardTitle></CardHeader>
          <CardContent className="text-sm space-y-2">
            {myStatus.length === 0 ? <p className="text-muted-foreground">No status changes.</p> : myStatus.map((s) => (
              <div key={s.id} className="py-1">
                <div className="text-xs text-muted-foreground">{s.date}</div>
                <div>{s.fromStatus} → <span className="font-medium">{s.toStatus}</span></div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="md:col-span-3">
          <CardHeader className="pb-2"><CardTitle className="text-base">Pastoral care notes</CardTitle></CardHeader>
          <CardContent>
            {!canSeeCare ? (
              <p className="text-sm text-muted-foreground italic">Care notes restricted to this contact's Branch Pastor and Main Pastors.</p>
            ) : myCare.length === 0 ? (
              <p className="text-sm text-muted-foreground">No care notes.</p>
            ) : (
              <div className="space-y-2">
                {myCare.map((c) => <CareNoteRow key={c.id} note={c} />)}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Line({ icon: Icon, children }: { icon: typeof Mail; children: React.ReactNode }) {
  return <div className="flex items-center gap-2 text-muted-foreground"><Icon className="w-4 h-4" /><span className="text-foreground">{children}</span></div>;
}

function CareNoteRow({ note }: { note: (typeof careInteractions)[number] }) {
  const [revealed, setRevealed] = useState(false);
  const staff = byId(note.staffContactId);
  return (
    <div className="p-3 rounded-lg border border-border">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <Badge variant="secondary">{note.category}</Badge>
          {note.sensitive && <Badge variant="outline" className="border-destructive/40 text-destructive"><Lock className="w-3 h-3 mr-1" />Sensitive</Badge>}
          <span className="text-muted-foreground text-xs">{note.date}</span>
        </div>
        <span className="text-xs text-muted-foreground">by {staff?.firstName} {staff?.lastName}</span>
      </div>
      <div className="mt-2 text-sm">
        {note.sensitive && !revealed ? (
          <Button size="sm" variant="outline" onClick={() => setRevealed(true)}>Confirm to view sensitive note</Button>
        ) : (
          note.notes
        )}
      </div>
    </div>
  );
}
