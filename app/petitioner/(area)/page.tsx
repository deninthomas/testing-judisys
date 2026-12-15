"use client";

import Link from "next/link";
import { CaseProgress } from "@/components/shared";
import { Icon } from "@/components/icon";
import type { IconName } from "@/components/icon";
import { Panel } from "@/components/ui";
import { nextHearing } from "@/lib/cases";
import { formatDate, formatTime, today } from "@/lib/format";
import { useStore } from "@/lib/store";

const SHORTCUTS: [string, string, string, IconName][] = [
  ["/petitioner/cases", "View case details", "Status, evidence and orders for every case you filed", "folder"],
  ["/petitioner/advocates", "View advocates", "Compare advocates and send a case request", "people"],
  ["/petitioner/hearings", "View hearing updates", "Past and future hearing dates", "calendar"],
  ["/petitioner/chat", "Chat with advocate", "Opens once an advocate accepts your case", "chat"],
  ["/petitioner/notifications", "Notifications", "Decisions and new hearing dates", "bell"],
];

export default function PetitionerHome() {
  const { db, session } = useStore();
  const cases = db.cases.filter((c) => c.petitionerId === session!.id);
  const ongoing = cases.filter((c) => c.status !== "Closed").slice(-3);
  const next = cases
    .flatMap((c) => nextHearing(c, today()) ?? [])
    .sort((a, b) => a.date.localeCompare(b.date))[0];

  return (
    <>
      <section className="welcome">
        <div>
          <h1>Welcome, {session!.name}</h1>
          <p>
            {next
              ? `Your next hearing is on ${formatDate(next.date)} at ${formatTime(next.time)}.`
              : "You have no hearings scheduled."}
          </p>
          <Link className="button" href="/petitioner/file-case">
            File a case
          </Link>
        </div>
        <img src="/images/case-files.svg" alt="" />
      </section>
      {ongoing.length > 0 && (
        <Panel title="Where your cases stand">
          {ongoing.map((c) => (
            <div key={c.id} className="case-row">
              <Link href={`/petitioner/cases/${c.id}`}>{c.title}</Link>
              <CaseProgress c={c} />
            </div>
          ))}
        </Panel>
      )}
      <ul className="shortcuts">
        {SHORTCUTS.map(([href, label, text, icon]) => (
          <li key={href}>
            <Link href={href}>
              <Icon name={icon} size={26} />
              <span>
                <strong>{label}</strong>
                {text}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
