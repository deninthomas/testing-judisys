"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon";
import { useStore } from "@/lib/store";
import type { Role } from "@/lib/types";

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Admin",
  petitioner: "Petitioner",
  advocate: "Advocate",
  court: "Court Office",
  judge: "Judge",
};

const NAV: Record<Role, [string, string, IconName][]> = {
  admin: [
    ["/admin", "Dashboard", "grid"],
    ["/admin/requests", "Petitioner requests", "inbox"],
    ["/admin/petitioners", "Petitioners", "people"],
    ["/admin/advocates", "Advocates", "people"],
    ["/admin/court-offices", "Court offices", "court"],
    ["/admin/feedback", "Feedback", "star"],
  ],
  petitioner: [
    ["/petitioner", "Home", "home"],
    ["/petitioner/file-case", "File a case", "add"],
    ["/petitioner/cases", "My cases", "folder"],
    ["/petitioner/advocates", "Advocates", "people"],
    ["/petitioner/hearings", "Hearing updates", "calendar"],
    ["/petitioner/chat", "Chat with advocate", "chat"],
    ["/petitioner/feedback", "Add feedback", "star"],
    ["/petitioner/notifications", "Notifications", "bell"],
    ["/petitioner/profile", "Profile", "person"],
  ],
  advocate: [
    ["/advocate", "Case requests", "inbox"],
    ["/advocate/cases", "My cases", "folder"],
    ["/advocate/evidence", "Add evidence", "evidence"],
    ["/advocate/chat", "Chat with petitioner", "chat"],
    ["/advocate/notifications", "Notifications", "bell"],
    ["/advocate/profile", "Profile", "person"],
  ],
  court: [
    ["/court", "Case management", "folder"],
    ["/court/schedule", "Schedule judge", "calendar"],
    ["/court/judges", "View judges", "people"],
    ["/court/judges/add", "Add judge", "add"],
  ],
  judge: [
    ["/judge", "View cases", "folder"],
    ["/judge/notifications", "Notifications", "bell"],
    ["/judge/profile", "Profile", "person"],
  ],
};

export function RoleShell({ role, children }: { role: Role; children: ReactNode }) {
  const { db, session, signOut } = useStore();
  const router = useRouter();
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const allowed = session?.role === role;

  useEffect(() => {
    if (!allowed) router.replace(`/${role}/login`);
  }, [allowed, role, router]);

  if (!allowed) {
    return (
      <p className="loading" role="status">
        Opening the login page
      </p>
    );
  }

  const unread = db.notifications.filter((n) => n.to === `${role}:${session.id}` && !n.read).length;

  return (
    <div className="shell">
      <aside className={menuOpen ? "sidebar open" : "sidebar"}>
        <Link href="/" className="brand">
          <img src="/images/logo.svg" alt="" width={36} height={36} />
          JudiSys
        </Link>
        <p className="role-name">{ROLE_LABEL[role]}</p>
        <nav aria-label={`${ROLE_LABEL[role]} menu`}>
          {NAV[role].map(([href, label, icon]) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              <Icon name={icon} />
              {label}
              {label === "Notifications" && unread > 0 && (
                <span className="count" aria-label={`${unread} unread`}>
                  {unread}
                </span>
              )}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="main">
        <div className="topbar">
          <button
            type="button"
            className="button quiet menu-button"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            Menu
          </button>
          <p>{session.name}</p>
          <button
            type="button"
            className="button quiet logout"
            onClick={() => {
              signOut();
              router.push("/");
            }}
          >
            Logout
          </button>
        </div>
        <main id="content">{children}</main>
      </div>
    </div>
  );
}
