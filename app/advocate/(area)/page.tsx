"use client";

import { useState } from "react";
import { EvidenceList, PetitionerDetails } from "@/components/shared";
import { Details, Empty, Modal, PageHead, Panel } from "@/components/ui";
import { notify } from "@/lib/cases";
import { formatDate } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function CaseRequests() {
  const { db, session, update, toast } = useStore();
  const [openId, setOpenId] = useState("");
  const requests = db.cases.filter((c) => c.advocateId === session!.id && c.request === "Pending");
  const c = requests.find((item) => item.id === openId);
  const me = db.advocates.find((a) => a.id === session!.id)!;

  function decide(accept: boolean) {
    const saved = update((draft) => {
      const item = draft.cases.find((x) => x.id === openId)!;
      item.request = accept ? "Accepted" : "Rejected";
      notify(
        draft,
        `petitioner:${item.petitionerId}`,
        `${accept ? "accepted" : "rejected"}-${item.id}`,
        accept
          ? `${me.name} accepted your case "${item.title}". You can now chat with them.`
          : `${me.name} rejected your case "${item.title}". You can request another advocate.`,
      );
    });
    if (saved) {
      toast(
        accept
          ? "Case accepted. The petitioner has been notified."
          : "Case rejected. The petitioner has been notified.",
      );
      setOpenId("");
    }
  }

  return (
    <>
      <PageHead title="Case requests" />
      <Panel>
        {requests.length === 0 ? (
          <Empty>No case requests are waiting.</Empty>
        ) : (
          <ul className="plain-list">
            {requests.map((item) => (
              <li key={item.id}>
                <div>
                  {item.title}
                  <small>
                    {item.type} case from {item.name}, filed {formatDate(item.filingDate)}
                  </small>
                </div>
                <button className="button small" onClick={() => setOpenId(item.id)}>
                  Review request
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
      {c && (
        <Modal title={c.title} onClose={() => setOpenId("")}>
          <div className="stack">
            <PetitionerDetails c={c} />
            <Details
              items={[
                ["Case type", c.type],
                ["Filing date", formatDate(c.filingDate)],
                ["Case description", c.description],
              ]}
            />
            <h3>Evidence</h3>
            <EvidenceList c={c} />
          </div>
          <div className="actions">
            <button className="button" onClick={() => decide(true)}>
              Approve
            </button>
            <button className="button quiet" onClick={() => decide(false)}>
              Reject
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
