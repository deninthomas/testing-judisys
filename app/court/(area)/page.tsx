"use client";

import Link from "next/link";
import { useState } from "react";
import { CaseInformation, EvidenceList, PetitionerDetails } from "@/components/shared";
import { DataTable, Modal, PageHead, Panel, Status } from "@/components/ui";
import { nameOf } from "@/lib/cases";
import { formatDate } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function CaseManagement() {
  const { db, session } = useStore();
  const [openId, setOpenId] = useState("");
  const cases = db.cases.filter(
    (c) => c.request === "Accepted" && (!c.courtId || c.courtId === session!.id),
  );
  const open = cases.find((c) => c.id === openId);

  return (
    <>
      <PageHead title="Case management">
        <Link className="button" href="/court/schedule">
          Schedule judge
        </Link>
      </PageHead>
      <Panel>
        <DataTable
          rows={cases}
          search={(c) => `${c.id} ${c.title} ${c.name}`}
          searchLabel="Search cases"
          empty="Cases appear here once an advocate accepts them."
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
            { label: "Case type", sort: (c) => c.type, cell: (c) => c.type },
            { label: "Petitioner name", cell: (c) => c.name },
            { label: "Filing date", sort: (c) => c.filingDate, cell: (c) => formatDate(c.filingDate) },
            { label: "Judge assigned", cell: (c) => nameOf(db.judges, c.judgeId) },
            { label: "Case status", cell: (c) => <Status value={c.status} /> },
          ]}
        />
      </Panel>
      {open && (
        <Modal title={open.title} onClose={() => setOpenId("")}>
          <div className="stack">
            <h3>Petitioner</h3>
            <PetitionerDetails c={open} />
            <h3>Case information</h3>
            <CaseInformation c={open} />
            <h3>Evidence</h3>
            <EvidenceList c={open} />
          </div>
        </Modal>
      )}
    </>
  );
}
