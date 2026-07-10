import { Link, useRouterState } from "@tanstack/react-router";
import { type ReactNode } from "react";
import { useDemo } from "@/lib/demo-context";
import { branchById, branches, demoRoles, roleBranchScope, roleLabel } from "@/lib/seed";
import { LayoutDashboard, Users, Calendar, ClipboardCheck, HandCoins, HeartHandshake, BarChart3, Church } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/contacts", label: "Contacts", icon: Users },
  { to: "/events", label: "Events", icon: Calendar },
  { to: "/checkin", label: "Check-In", icon: ClipboardCheck },
  { to: "/giving", label: "Giving", icon: HandCoins },
  { to: "/care", label: "Care Notes", icon: HeartHandshake },
  { to: "/reports", label: "Reports", icon: BarChart3 },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { role, setRole } = useDemo();
  const scope = roleBranchScope(role);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const scopeBranches =
    scope === "all" ? branches : branches.filter((b) => scope.includes(b.id));

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="w-64 shrink-0 bg-sidebar border-r border-sidebar-border flex flex-col">
        <div className="px-5 py-6 flex items-center gap-3 border-b border-sidebar-border">
          <div className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
            <Church className="w-5 h-5" />
          </div>
          <div>
            <div className="font-serif text-lg font-semibold leading-tight text-sidebar-foreground">Grace Network</div>
            <div className="text-xs text-muted-foreground">Church Operations</div>
          </div>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {nav.map((item) => {
            const active = pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="px-4 py-4 border-t border-sidebar-border text-xs text-muted-foreground">
          <div className="font-medium text-sidebar-foreground">{role.name}</div>
          <div>{roleLabel(role)}</div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-card/50 backdrop-blur px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Scope:</span>
              {scope === "all" ? (
                <Badge variant="outline" className="border-primary/40 text-primary bg-primary/5">All 5 branches</Badge>
              ) : (
                scopeBranches.map((b) => (
                  <span key={b.id} className="branch-chip">
                    <span className="w-2 h-2 rounded-full" style={{ background: b.color }} />
                    {b.name}
                  </span>
                ))
              )}
              {role.kind === "YouthLeader" && (
                <Badge variant="outline" className="border-accent/40 text-accent-foreground bg-accent/10">Youth-only</Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary text-secondary-foreground text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Prototype — role switcher below is a demo aid
            </div>
            <Select
              value={demoRoles.indexOf(role).toString()}
              onValueChange={(v) => setRole(demoRoles[parseInt(v, 10)])}
            >
              <SelectTrigger className="w-72">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {demoRoles.map((r, i) => (
                  <SelectItem key={i} value={i.toString()}>
                    <span className="text-xs text-muted-foreground mr-2">[{roleLabel(r)}]</span>
                    {r.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </header>
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

export function BranchChip({ branchId }: { branchId: string }) {
  const b = branchById(branchId);
  return (
    <span className="branch-chip">
      <span className="w-2 h-2 rounded-full" style={{ background: b.color }} />
      {b.name}
    </span>
  );
}
