import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { careInteractions, contactById, roleBranchScope } from "@/lib/seed";
import { useDemo } from "@/lib/demo-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BranchChip } from "@/components/AppShell";
import { Lock, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/_app/care")({
  component: CarePage,
});

function CarePage() {
  const { role } = useDemo();
  const scope = roleBranchScope(role);
  const canAccess = role.kind === "MainPastor" || role.kind === "BranchPastor";

  if (!canAccess) {
    return (
      <div className="p-8">
        <Card className="border-destructive/30">
          <CardContent className="p-6 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            <div>
              <div className="font-medium">Access restricted</div>
              <div className="text-sm text-muted-foreground">Pastoral care notes are visible to Branch Pastors and Main Pastors only.</div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const notes = careInteractions.filter((c) => {
    const contact = contactById(c.contactId);
    if (!contact) return false;
    return scope === "all" || scope.includes(contact.homeBranchId);
  });

  return (
    <div className="p-8 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-serif font-semibold">Pastoral Care Notes</h1>
        <p className="text-muted-foreground mt-1">
          {notes.length} recent interactions. Sensitive notes require confirm-to-view.
        </p>
      </div>

      <div className="space-y-3">
        {notes.map((n) => <NoteCard key={n.id} note={n} />)}
        {notes.length === 0 && <p className="text-muted-foreground text-sm">No care notes in your scope.</p>}
      </div>
    </div>
  );
}

function NoteCard({ note }: { note: (typeof careInteractions)[number] }) {
  const contact = contactById(note.contactId);
  const staff = contactById(note.staffContactId);
  const [revealed, setRevealed] = useState(false);
  return (
    <Card>
      <CardContent className="p-5 space-y-3">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              {contact && <Link to="/contacts/$id" params={{ id: contact.id }} className="font-medium hover:text-primary">{contact.firstName} {contact.lastName}</Link>}
              {contact && <BranchChip branchId={contact.homeBranchId} />}
              <Badge variant="secondary">{note.category}</Badge>
              {note.sensitive && (
                <Badge variant="outline" className="border-destructive/40 text-destructive">
                  <Lock className="w-3 h-3 mr-1" />Sensitive
                </Badge>
              )}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {note.date} · by {staff?.firstName} {staff?.lastName}
            </div>
          </div>
        </div>
        <div className="text-sm">
          {note.sensitive && !revealed ? (
            <div className="p-4 rounded-lg bg-secondary/60 border border-dashed border-border flex items-center justify-between gap-3">
              <span className="text-muted-foreground text-sm">This note is marked sensitive.</span>
              <Button size="sm" variant="outline" onClick={() => setRevealed(true)}>
                <Lock className="w-3 h-3 mr-1.5" /> Confirm to view
              </Button>
            </div>
          ) : (
            <p>{note.notes}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
