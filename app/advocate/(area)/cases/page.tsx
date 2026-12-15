"use client";

import { useState } from "react";
import { CaseInformation, EvidenceList, PetitionerDetails } from "@/components/shared";
import { DataTable, Modal, PageHead, Panel, Status } from "@/components/ui";
import { nextHearing } from "@/lib/cases";
import { formatDate, formatTime, today } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function AdvocateCases() {
  const { db, session } = useStore();
  const [openId, setOpenId] = useState("");
  const cases = db.cases.filter((c) => c.advocateId === session!.id && c.request === "Accepted");
  const open = cases.find((c) => c.id === openId);

  return (
    <>
      <PageHead title="My cases" />
      <Panel>
        <DataTable
          rows={cases}
          search={(c) => `${c.id} ${c.title} ${c.name}`}
          searchLabel="Search cases"
          empty="Cases you accept appear here."
          columns={[
            { label: "Case id", sort: (c) => Number(c.id), cell: (c) => c.id },
            {
              label: "Case title",
              sort: (c) => c.title,
              cell: (c) => (
                <button className="link" onClick={() => setOpenId(c.id)}>
                  {c.title}
                </button>
              ),
            },
            { label: "Petitioner name", cell: (c) => c.name },
            { label: "Case status", cell: (c) => <Status value={c.status} /> },
            {
              label: "Next hearing",
              cell: (c) => {
                const next = nextHearing(c, today());
                return next ? `${formatDate(next.date)}, ${formatTime(next.time)}` : "Not scheduled";
              },
            },
          ]}
        />
      </Panel>
      {open && (
        <Modal title={open.title} onClose={() => setOpenId("")}>
          <div className="stack">
            <CaseInformation c={open} />
            <h3>Petitioner</h3>
            <PetitionerDetails c={open} />
            <h3>Evidence</h3>
            <EvidenceList c={open} />
          </div>
        </Modal>
      )}
    </>
  );
}
