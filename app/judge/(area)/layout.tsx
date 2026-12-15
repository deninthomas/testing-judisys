import type { ReactNode } from "react";
import { RoleShell } from "@/components/shell";

export default function JudgeLayout({ children }: { children: ReactNode }) {
  return <RoleShell role="judge">{children}</RoleShell>;
}
