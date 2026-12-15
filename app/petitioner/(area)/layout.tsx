import type { ReactNode } from "react";
import { RoleShell } from "@/components/shell";

export default function PetitionerLayout({ children }: { children: ReactNode }) {
  return <RoleShell role="petitioner">{children}</RoleShell>;
}
