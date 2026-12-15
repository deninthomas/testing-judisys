"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CaseInformation, CaseProgress, EvidenceList, PetitionerDetails } from "@/components/shared";
import { Empty, PageHead, Panel, Status } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function CaseDetails() {
  const { db } = useStore();
  const { id } = useParams<{ id: string }>();
  const c = db.cases.find((item) => item.id === id);
  if (!c) return <Empty>This case could not be found.</Empty>;

  return (
    <>
      <PageHead title={c.title}>
        <Link href="/petitioner/cases">All my cases</Link>
      </PageHead>
      <Panel title="Progress">
        <CaseProgress c={c} />
      </Panel>
      <Panel title="Case information">
        <CaseInformation c={c} />
      </Panel>
      <Panel title="Advocate request">
        <p>
          <Status value={c.request} />
        </p>
        {c.request === "Rejected" && (
          <p>
            The advocate did not take this case.{" "}
            <Link href="/petitioner/advocates">Request another advocate</Link>
          </p>
        )}
      </Panel>
      <Panel title="Petitioner details">
        <PetitionerDetails c={c} />
      </Panel>
      <Panel title="Evidence">
        <EvidenceList c={c} />
      </Panel>
      <Panel title="Orders issued">
        {c.orders.length === 0 ? (
          <Empty>No orders issued yet.</Empty>
        ) : (
          <ul className="plain-list">
            {c.orders.map((o) => (
              <li key={o.id}>
                <div>
                  {o.text}
                  <small>{formatDate(o.date)}</small>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
