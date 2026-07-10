import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { givings, branches, contactById, roleBranchScope } from "@/lib/seed";
import { useDemo } from "@/lib/demo-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BranchChip } from "@/components/AppShell";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid, Cell } from "recharts";

export const Route = createFileRoute("/_app/giving")({
  component: GivingPage,
});

const funds = ["all", "General Fund", "Building Fund", "Youth Ministry Fund", "Missions Fund"];

function GivingPage() {
  const { role } = useDemo();
  const scope = roleBranchScope(role);
  const [fund, setFund] = useState("all");
  const [branchF, setBranchF] = useState<string>(scope === "all" ? "all" : scope[0]);

  const scoped = useMemo(() => givings.filter((g) => {
    if (scope !== "all" && !scope.includes(g.branchId)) return false;
    if (branchF !== "all" && g.branchId !== branchF) return false;
    if (fund !== "all" && g.fund !== fund) return false;
    return true;
  }), [scope, branchF, fund]);

  const total = scoped.reduce((s, g) => s + g.amount, 0);
  const byBranch = branches.map((b) => ({
    branch: b.name,
    amount: scoped.filter((g) => g.branchId === b.id).reduce((s, g) => s + g.amount, 0),
    color: b.color,
    id: b.id,
  }));
  const byFund = ["General Fund", "Building Fund", "Youth Ministry Fund", "Missions Fund"].map((f) => ({
    fund: f,
    amount: scoped.filter((g) => g.fund === f).reduce((s, g) => s + g.amount, 0),
  }));

  return (
    <div className="p-8 space-y-6 max-w-[1400px]">
      <div>
        <h1 className="text-3xl font-serif font-semibold">Giving</h1>
        <p className="text-muted-foreground mt-1">
          {scope === "all" ? "All-branch rollup." : "Scoped to your branch."} Youth Ministry Fund cuts across all branches.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-wrap gap-3 items-center">
          <Select value={fund} onValueChange={setFund}>
            <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
            <SelectContent>
              {funds.map((f) => <SelectItem key={f} value={f}>{f === "all" ? "All funds" : f}</SelectItem>)}
            </SelectContent>
          </Select>
          {scope === "all" && (
            <Select value={branchF} onValueChange={setBranchF}>
              <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All branches</SelectItem>
                {branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          <div className="ml-auto text-right">
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Total</div>
            <div className="text-2xl font-serif font-semibold">${total.toLocaleString()}</div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">By branch</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={byBranch}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="branch" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} contentStyle={{ borderRadius: 8, border: "1px solid var(--color-border)" }} />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                  {byBranch.map((b) => <Cell key={b.id} fill={b.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-base">By fund</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {byFund.map((f) => {
                const max = Math.max(...byFund.map((x) => x.amount), 1);
                return (
                  <div key={f.fund}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{f.fund}</span>
                      <span className="font-medium">${f.amount.toLocaleString()}</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full" style={{ width: `${(f.amount / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-base">Recent gifts</CardTitle></CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="border-b border-border">
              <tr className="text-left text-xs uppercase text-muted-foreground tracking-wider">
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Contact</th>
                <th className="px-5 py-3">Branch</th>
                <th className="px-5 py-3">Fund</th>
                <th className="px-5 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {scoped.slice(0, 40).map((g) => {
                const c = contactById(g.contactId);
                return (
                  <tr key={g.id} className="border-b border-border/40 hover:bg-secondary/30">
                    <td className="px-5 py-3 text-muted-foreground">{g.date}</td>
                    <td className="px-5 py-3">{c ? `${c.firstName} ${c.lastName}` : "—"}</td>
                    <td className="px-5 py-3"><BranchChip branchId={g.branchId} /></td>
                    <td className="px-5 py-3">{g.fund}</td>
                    <td className="px-5 py-3 text-right font-medium">${g.amount.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
