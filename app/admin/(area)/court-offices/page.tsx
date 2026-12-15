"use client";

import { DataTable, Details, PageHead, Panel, Status } from "@/components/ui";
import { nameOf } from "@/lib/cases";
import { formatTime } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function CourtOffices() {
  const { db } = useStore();

  return (
    <>
      <PageHead title="Court offices" />
      {db.courts.map((court) => (
        <Panel key={court.id} title={court.name}>
          <div className="stack">
            <Details
              items={[
                ["Court type", court.type],
                ["Jurisdiction", court.jurisdiction],
                ["Operating hours", `${formatTime(court.opens)} to ${formatTime(court.closes)}`],
                ["Contact number", court.phone],
                ["Email id", court.email],
                ["Judges assigned", String(db.judges.filter((j) => j.courtId === court.id).length)],
              ]}
            />
            <DataTable
              rows={db.cases.filter((c) => c.courtId === court.id)}
              empty="No cases scheduled at this court yet."
              columns={[
                { label: "Case", cell: (c) => `${c.id}: ${c.title}` },
                { label: "Petitioner details", cell: (c) => `${c.name}, ${c.phone}` },
                {
                  label: "Advocate details",
                  cell: (c) => {
                    const a = db.advocates.find((item) => item.id === c.advocateId);
                    return a ? `${a.name}, ${a.phone}` : "Not assigned";
                  },
                },
                { label: "Judge assigned", cell: (c) => nameOf(db.judges, c.judgeId) },
                { label: "Status", cell: (c) => <Status value={c.status} /> },
              ]}
            />
          </div>
        </Panel>
      ))}
    </>
  );
}
