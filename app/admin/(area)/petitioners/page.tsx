"use client";

import { DataTable, PageHead, Panel, Photo } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { Petitioner } from "@/lib/types";

export default function Petitioners() {
  const { db } = useStore();
  const casesOf = (p: Petitioner) => db.cases.filter((c) => c.name === p.name).length;

  return (
    <>
      <PageHead title="Petitioners" />
      <Panel>
        <DataTable
          rows={db.petitioners.filter((p) => p.status === "Approved")}
          search={(p) => `${p.name} ${p.email} ${p.phone}`}
          searchLabel="Search petitioners"
          columns={[
            {
              label: "Name",
              sort: (p) => p.name,
              cell: (p) => (
                <div className="person">
                  <Photo src={p.photo} name={p.name} />
                  {p.name}
                </div>
              ),
            },
            { label: "Cases registered", sort: casesOf, cell: casesOf },
            { label: "Email id", cell: (p) => p.email },
            { label: "Phone number", cell: (p) => p.phone },
            { label: "Aadhaar card number", cell: (p) => p.aadhaar },
            { label: "Address", cell: (p) => p.address },
            { label: "Pin code", cell: (p) => p.pin },
          ]}
        />
      </Panel>
    </>
  );
}
