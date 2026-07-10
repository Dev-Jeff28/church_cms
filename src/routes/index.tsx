import { createFileRoute, Link } from "@tanstack/react-router";
import { Church, ArrowRight } from "lucide-react";
import { useDemo } from "@/lib/demo-context";
import { demoRoles, roleLabel } from "@/lib/seed";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  const { setRole } = useDemo();
  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16 bg-gradient-to-br from-background via-secondary/40 to-background">
      <div className="max-w-4xl w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
            <Church className="w-5 h-5" />
          </div>
          <div>
            <div className="font-serif text-xl font-semibold">Grace Network</div>
            <div className="text-xs text-muted-foreground">Multi-Branch Church Management</div>
          </div>
        </div>

        <h1 className="text-5xl font-serif font-semibold tracking-tight leading-tight max-w-2xl">
          One tool for pastors, five branches, one shared calling.
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl">
          Manage contacts, services, cell groups, giving, and pastoral care across all locations —
          with the right scope for every role. This is a clickable prototype seeded with sample data.
        </p>

        <div className="mt-10">
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">
            Choose a demo role to explore
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {demoRoles.map((r, i) => (
              <Link
                key={i}
                to="/dashboard"
                onClick={() => setRole(r)}
                className="group flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3.5 hover:border-primary/50 hover:shadow-sm transition-all"
              >
                <div>
                  <div className="text-sm font-medium">{r.name}</div>
                  <div className="text-xs text-muted-foreground">{roleLabel(r)}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition" />
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 text-xs text-muted-foreground">
          Prototype note: no real authentication. You can switch roles at any time from the top bar.
        </div>
      </div>
    </div>
  );
}
