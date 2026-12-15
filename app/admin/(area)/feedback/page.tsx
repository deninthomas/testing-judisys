"use client";

import { DataTable, PageHead, Panel } from "@/components/ui";
import { nameOf } from "@/lib/cases";
import { formatStamp } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function FeedbackList() {
  const { db } = useStore();
  return (
    <>
      <PageHead title="Feedback" />
      <Panel>
        <DataTable
          rows={[...db.feedback].reverse()}
          empty="No feedback yet."
          columns={[
            { label: "Feedback id", cell: (f) => f.id },
            { label: "Description", cell: (f) => f.text.slice(0, 120) },
            { label: "Petitioner", cell: (f) => nameOf(db.petitioners, f.petitionerId) },
            { label: "Case id", cell: (f) => f.caseId },
            { label: "Received", cell: (f) => formatStamp(f.at) },
          ]}
        />
      </Panel>
    </>
  );
}
