import { createContext, useContext, useState, type ReactNode } from "react";
import { demoRoles, type Role } from "./seed";

interface DemoContextValue {
  role: Role;
  setRole: (r: Role) => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>(demoRoles[0]);
  return <DemoContext.Provider value={{ role, setRole }}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be inside DemoProvider");
  return ctx;
}
