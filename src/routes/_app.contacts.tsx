import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { contacts, branches, branchById, roleBranchScope } from "@/lib/seed";
import { useDemo } from "@/lib/demo-context";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BranchChip } from "@/components/AppShell";
import { Search } from "lucide-react";

export const Route = createFileRoute("/_app/contacts")({
  component: ContactsPage,
});

const allTags = ["Youth", "Worship Team", "Ushering", "Sunday School", "Leadership"];
const allTypes = ["Member", "Visitor", "WellWisher", "Donor", "MinistryPartner"];

function ContactsPage() {
  const { role } = useDemo();
  const scope = roleBranchScope(role);
  const canSwitchBranch = scope === "all";

  const [query, setQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState<string>(scope === "all" ? "all" : scope[0]);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [tagFilter, setTagFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    return contacts.filter((c) => {
      if (scope !== "all" && !scope.includes(c.homeBranchId)) return false;
      if (role.kind === "YouthLeader" && !c.tags.includes("Youth")) return false;
      if (branchFilter !== "all" && c.homeBranchId !== branchFilter) return false;
      if (typeFilter !== "all" && !c.contactType.includes(typeFilter as any)) return false;
      if (tagFilter !== "all" && !c.tags.includes(tagFilter)) return false;
      if (query && !`${c.firstName} ${c.lastName} ${c.email}`.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [query, branchFilter, typeFilter, tagFilter, scope, role.kind]);

  return (
    <div className="p-8 space-y-6 max-w-[1600px]">
      <div>
        <h1 className="text-3xl font-serif font-semibold">Contact Directory</h1>
        <p className="text-muted-foreground mt-1">
          {filtered.length} of {contacts.length} people {role.kind === "YouthLeader" && "(youth-only scope)"}
        </p>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or email…" className="pl-9" />
          </div>
          {canSwitchBranch && (
            <Select value={branchFilter} onValueChange={setBranchFilter}>
              <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All branches</SelectItem>
                {branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {allTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={tagFilter} onValueChange={setTagFilter}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Tag" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All tags</SelectItem>
              {allTags.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border">
              <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Branch</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Tags</th>
                <th className="px-5 py-3">Contact</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} className="border-b border-border/50 hover:bg-secondary/30 transition">
                  <td className="px-5 py-3">
                    <Link to="/contacts/$id" params={{ id: c.id }} className="font-medium hover:text-primary">
                      {c.firstName} {c.lastName}
                    </Link>
                  </td>
                  <td className="px-5 py-3"><BranchChip branchId={c.homeBranchId} /></td>
                  <td className="px-5 py-3 text-muted-foreground">{c.primaryStatus}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      {c.contactType.map((t) => <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>)}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap gap-1">
                      {c.tags.map((t) => (
                        <Badge key={t} variant="outline" className={t === "Youth" ? "border-accent/50 text-accent-foreground bg-accent/10" : ""}>
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground text-xs">{c.email}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="p-8 text-center text-muted-foreground">No contacts match your filters.</div>}
        </CardContent>
      </Card>
    </div>
  );
}
