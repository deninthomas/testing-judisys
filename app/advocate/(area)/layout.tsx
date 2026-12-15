import type { ReactNode } from "react";
import { RoleShell } from "@/components/shell";

export default function AdvocateLayout({ children }: { children: ReactNode }) {
  return <RoleShell role="advocate">{children}</RoleShell>;
}
