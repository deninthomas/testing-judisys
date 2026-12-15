"use client";

import Link from "next/link";
import { DataTable, PageHead, Panel, Status } from "@/components/ui";
import { nameOf, nextHearing } from "@/lib/cases";
import { formatDate, formatTime, today } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function MyCases() {
  const { db, session } = useStore();
  return (
    <>
      <PageHead title="My cases">
        <Link className="button" href="/petitioner/file-case">
          File a case
        </Link>
      </PageHead>
      <Panel>
        <DataTable
          rows={db.cases.filter((c) => c.petitionerId === session!.id).reverse()}
          search={(c) => `${c.id} ${c.title} ${c.type}`}
          searchLabel="Search cases"
          empty="You have not filed a case yet."
          columns={[
            {
              label: "Case title",
              sort: (c) => c.title,
              cell: (c) => <Link href={`/petitioner/cases/${c.id}`}>{c.title}</Link>,
            },
            { label: "Case type", cell: (c) => c.type },
            { label: "Advocate name", cell: (c) => nameOf(db.advocates, c.advocateId) },
            { label: "Request", cell: (c) => <Status value={c.request} /> },
            { label: "Filing date", sort: (c) => c.filingDate, cell: (c) => formatDate(c.filingDate) },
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
