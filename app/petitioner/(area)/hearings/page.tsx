"use client";

import { Details, Empty, PageHead, Panel } from "@/components/ui";
import { byDate, nameOf } from "@/lib/cases";
import { formatDate, today } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Hearing } from "@/lib/types";

function clock(time: string) {
  const [h, m] = time.split(":");
  const hour = Number(h);
  return hour > 12 ? `${hour - 12}:${m} PM` : `${hour}:${m} AM`;
}

function HearingList({ title, hearings }: { title: string; hearings: Hearing[] }) {
  return (
    <div>
      <h3>{title}</h3>
      {hearings.length === 0 ? (
        <Empty>None.</Empty>
      ) : (
        <ul className="plain-list">
          {hearings.map((h) => (
            <li key={h.id}>
              <div>
                {formatDate(h.date)}, {clock(h.time)}
                <small>
                  {h.room}, {h.location}
                </small>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function HearingUpdates() {
  const { db, session } = useStore();
  const now = today();
  const cases = db.cases.filter((c) => c.petitionerId === session!.id && c.hearings.length > 0);

  return (
    <>
      <PageHead title="Hearing updates" />
      {cases.length === 0 && (
        <Panel>
          <Empty>No hearings have been scheduled for your cases.</Empty>
        </Panel>
      )}
      {cases.map((c) => {
        const hearings = [...c.hearings].sort(byDate);
        return (
          <Panel key={c.id} title={c.title}>
            <div className="stack">
              <Details
                items={[
                  ["Case id", c.id],
                  ["Case type", c.type],
                  ["Petitioner name", c.name],
                  ["Court type", db.courts.find((item) => item.id === c.courtId)?.type],
                  ["Judge's name", nameOf(db.judges, c.judgeId)],
                ]}
              />
              <HearingList title="Future hearings" hearings={hearings.filter((h) => h.date > now)} />
              <HearingList title="Past hearings" hearings={hearings.filter((h) => h.date < now)} />
            </div>
          </Panel>
        );
      })}
    </>
  );
}
