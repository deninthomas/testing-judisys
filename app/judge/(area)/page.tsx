"use client";

import Link from "next/link";
import { useState } from "react";
import { DataTable, PageHead, Panel, Status } from "@/components/ui";
import { nameOf, nextHearing } from "@/lib/cases";
import { formatDate, formatTime, today } from "@/lib/format";
import { useStore } from "@/lib/store";

const FILTERS = ["All", "Open", "In progress", "Closed"];

export default function JudgeCases() {
  const { db, session } = useStore();
  const [filter, setFilter] = useState("All");
  const cases = db.cases.filter((c) => c.judgeId === session!.id);

  return (
    <>
      <PageHead title="View cases">
        <div className="toggle" role="group" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </PageHead>
      <Panel>
        <DataTable
          key={filter}
          rows={cases.filter((c) => filter === "All" || c.status === filter)}
          search={(c) => `${c.id} ${c.title} ${c.name}`}
          searchLabel="Search cases"
          empty={filter === "All" ? "No cases assigned to you yet." : `No ${filter.toLowerCase()} cases.`}
          columns={[
            { label: "Case number", sort: (c) => Number(c.id), cell: (c) => c.id },
            {
              label: "Case title",
              sort: (c) => c.title,
              cell: (c) => <Link href={`/judge/cases/${c.id}`}>{c.title}</Link>,
            },
            { label: "Case type", cell: (c) => c.type },
            { label: "Case status", cell: (c) => <Status value={c.status} /> },
            { label: "Filing date", sort: (c) => c.filingDate, cell: (c) => formatDate(c.filingDate) },
            { label: "Petitioner name", cell: (c) => c.name },
            { label: "Advocate name", cell: (c) => nameOf(db.advocates, c.advocateId) },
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
    </>
  );
}
