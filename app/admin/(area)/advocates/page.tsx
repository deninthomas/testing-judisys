"use client";

import { useState } from "react";
import { AdvocateTable } from "@/components/shared";
import { Empty, Modal, PageHead, Panel, Status } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { Advocate } from "@/lib/types";

export default function Advocates() {
  const { db } = useStore();
  const [open, setOpen] = useState<Advocate | null>(null);
  const cases = db.cases.filter((c) => c.advocateId === open?.id && c.request === "Accepted");

  return (
    <>
      <PageHead title="Advocates" />
      <Panel>
        <AdvocateTable
          action={(a) => (
            <button className="button quiet small" onClick={() => setOpen(a)}>
              View cases
            </button>
          )}
        />
      </Panel>
      {open && (
        <Modal title={`Cases assigned to ${open.name}`} onClose={() => setOpen(null)}>
          {cases.length === 0 ? (
            <Empty>No cases assigned yet.</Empty>
          ) : (
            <ul className="plain-list">
              {cases.map((c) => (
                <li key={c.id}>
                  <div>
                    {c.title}
                    <small>
                      Case {c.id}, {c.type}, filed by {c.name}
                    </small>
                  </div>
                  <Status value={c.status} />
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}
    </>
  );
}
