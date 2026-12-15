"use client";

import { useState } from "react";
import { Details, Empty, PageHead, Panel, Status } from "@/components/ui";
import { useStore } from "@/lib/store";

export default function PetitionerRequests() {
  const { db, update, toast } = useStore();
  const [query, setQuery] = useState("");

  const pending = db.petitioners.filter((p) => p.status === "Pending");
  const term = query.trim().toLowerCase();
  const visible = pending.filter((p) => `${p.name} ${p.email} ${p.phone}`.toLowerCase().includes(term));
  const decided = db.petitioners.filter((p) => p.status === "Rejected");

  function decide(index: number, status: "Approved" | "Rejected") {
    const { id } = pending[index];
    const saved = update((draft) => {
      draft.petitioners.find((p) => p.id === id)!.status = status;
    });
    if (saved) toast(status === "Approved" ? "Request approved." : "Request rejected.");
  }

  return (
    <>
      <PageHead title="Petitioner requests" />
      {pending.length > 0 && (
        <label className="search">
          <span>Search requests</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      )}
      {visible.length === 0 && (
        <Panel>
          <Empty>{pending.length === 0 ? "No requests are waiting." : "No matching records."}</Empty>
        </Panel>
      )}
      {visible.map((p, index) => (
        <Panel key={p.id} title={p.name}>
          <div className="stack">
            <Details
              items={[
                ["Email id", p.email],
                ["Phone number", p.phone],
                ["Aadhaar card number", p.aadhaar],
                ["Address", p.address],
                ["Pin code", p.pin],
              ]}
            />
            <div className="toggle" role="group" aria-label={`Decision for ${p.name}`}>
              <button type="button" onClick={() => decide(index, "Approved")}>
                Approve
              </button>
              <button type="button" onClick={() => decide(index, "Rejected")}>
                Reject
              </button>
            </div>
          </div>
        </Panel>
      ))}
      {decided.length > 0 && (
        <Panel title="Rejected requests">
          <ul className="plain-list">
            {decided.map((p) => (
              <li key={p.id}>
                <div>
                  {p.name}
                  <small>{p.email}</small>
                </div>
                <Status value={p.status} />
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
