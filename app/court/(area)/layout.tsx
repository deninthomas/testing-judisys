import type { ReactNode } from "react";
import { RoleShell } from "@/components/shell";

export default function CourtLayout({ children }: { children: ReactNode }) {
  return <RoleShell role="court">{children}</RoleShell>;
}
