"use client";

import Link from "next/link";
import { useState } from "react";
import { AdvocateTable } from "@/components/shared";
import { Empty, Modal, PageHead, Panel } from "@/components/ui";
import { notify } from "@/lib/cases";
import { useStore } from "@/lib/store";
import type { Advocate, CourtCase } from "@/lib/types";

export default function ViewAdvocates() {
  const { db, session, update, toast } = useStore();
  const [chosen, setChosen] = useState<Advocate | null>(null);
  const cases = db.cases.filter(
    (c) =>
      c.petitionerId === session!.id &&
      c.request === "Rejected" &&
      c.type === chosen?.practice &&
      c.advocateId !== chosen.id,
  );

  function request(c: CourtCase, advocate: Advocate) {
    const saved = update((draft) => {
      const item = draft.cases.find((x) => x.id === c.id)!;
      item.advocateId = advocate.id;
      item.request = "Pending";
      notify(
        draft,
        `advocate:${advocate.id}`,
        `request-${c.id}`,
        `${c.name} sent you a case request: "${c.title}".`,
      );
    });
    if (saved) {
      toast(`Request sent to ${advocate.name}.`);
      setChosen(null);
    }
  }

  return (
    <>
      <PageHead title="Advocates" />
      <Panel>
        <AdvocateTable
          action={(a) => (
            <button className="button small" onClick={() => setChosen(a)}>
              Request
            </button>
          )}
        />
      </Panel>
      {chosen && (
        <Modal title={`Request ${chosen.name}`} onClose={() => setChosen(null)}>
          {cases.length === 0 ? (
            <Empty>
              You have no {chosen.practice.toLowerCase()} case waiting for a new advocate.{" "}
              <Link href="/petitioner/file-case">File a case</Link> and choose this advocate there.
            </Empty>
          ) : (
            <ul className="plain-list">
              {cases.map((c) => (
                <li key={c.id}>
                  <div>
                    {c.title}
                    <small>Case {c.id}</small>
                  </div>
                  <button className="button small" onClick={() => request(c, chosen)}>
                    Send request
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}
    </>
  );
}
