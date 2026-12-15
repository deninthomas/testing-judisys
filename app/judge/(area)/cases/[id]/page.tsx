"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Select, TextField, useForm } from "@/components/form";
import { DataTable, Details, Empty, PageHead, Panel, Status } from "@/components/ui";
import { addHearing, nameOf, nextHearing, notify } from "@/lib/cases";
import { formatDate, formatTime, today } from "@/lib/format";
import { useStore } from "@/lib/store";
import { messages } from "@/lib/validate";
import type { CaseStatus, CourtCase } from "@/lib/types";

const DOCUMENT_TYPES: Record<string, string> = {
  Document: "Document",
  Photo: "Photo",
  Video: "Video",
  Audio: "Video",
  Physical: "Physical",
  Testimony: "Testimony",
};

export default function JudgeCase() {
  const { db, session } = useStore();
  const { id } = useParams<{ id: string }>();
  const c = db.cases.find((item) => item.id === id && item.judgeId === session!.id);
  if (!c) return <Empty>This case could not be found.</Empty>;

  const next = nextHearing(c, today());
  const advocate = db.advocates.find((a) => a.id === c.advocateId);
  const history = c.hearings
    .filter((h) => h.date < today())
    .sort((a, b) => formatDate(a.date).localeCompare(formatDate(b.date)));

  return (
    <>
      <PageHead title={c.title}>
        <Link href="/judge">All cases</Link>
      </PageHead>
      <Panel title="Case details">
        <Details
          items={[
            ["Case number", c.id],
            ["Case type", c.type],
            ["Filing date", formatDate(c.filingDate)],
            ["Case status", <Status key="status" value={c.status} />],
            ["Petitioner name", c.name],
            ["Petitioner contact", `${c.phone}, ${c.email}`],
            ["Advocate name", nameOf(db.advocates, c.advocateId)],
            ["Advocate contact", advocate && `${advocate.phone}, ${advocate.email}`],
            ["Hearing date", next ? formatDate(next.date) : "Not scheduled"],
            ["Hearing time", next ? formatTime(next.time) : "Not scheduled"],
            ["Case description", c.description],
          ]}
        />
      </Panel>
      <Panel title="Evidence">
        <DataTable
          rows={c.evidence}
          empty="No evidence uploaded yet."
          columns={[
            { label: "Uploaded document", cell: (e) => e.title },
            { label: "Document type", cell: (e) => DOCUMENT_TYPES[e.type] },
            { label: "Category", cell: (e) => e.category },
            { label: "Date uploaded", sort: (e) => e.submittedOn, cell: (e) => formatDate(e.submittedOn) },
            {
              label: "Download",
              cell: (e) =>
                e.file ? (
                  <a className="button quiet small" href={e.file.data} download={c.evidence[0].file?.name}>
                    Download
                  </a>
                ) : (
                  "No file"
                ),
            },
          ]}
        />
      </Panel>
      <Panel title="Case history">
        <div className="stack">
          <h3>Previous hearings</h3>
          {history.length === 0 ? (
            <Empty>No previous hearings.</Empty>
          ) : (
            <ul className="plain-list">
              {history.map((h) => (
                <li key={h.id}>
                  <div>
                    {formatDate(h.date)}, {formatTime(h.time)}
                    <small>{h.room}</small>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <h3>Judgments and orders issued</h3>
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
        </div>
      </Panel>
      <CaseActions c={c} />
    </>
  );
}

function CaseActions({ c }: { c: CourtCase }) {
  const { update, toast } = useStore();
  const hearing = useForm({ date: "", endDate: "", time: "" });
  const status = useForm({ status: "" });

  function schedule() {
    const v = hearing.values;
    const ok = hearing.check({
      date: !v.date ? messages.required : v.date < today() && "Choose today or a later date",
      endDate: !v.endDate
        ? messages.required
        : v.endDate < v.date && "The end date must be on or after the start date",
      time: !v.time && messages.required,
    });
    if (!ok) return;
    const last = c.hearings[c.hearings.length - 1];
    const saved = update((draft) => {
      const item = draft.cases.find((x) => x.id === c.id)!;
      const id = addHearing(draft, item, { ...v, room: last.room, location: last.location });
      const text = `A hearing for "${c.title}" is scheduled on ${formatDate(v.date)} at ${formatTime(v.time)}.`;
      notify(draft, `petitioner:${c.petitionerId}`, `hearing-${c.id}-${id}`, text);
      notify(draft, `advocate:${c.advocateId}`, `hearing-${c.id}-${id}`, text);
    });
    if (saved) {
      toast("Hearing scheduled.");
      hearing.setAll({ date: "", endDate: "", time: "" });
    }
  }

  function changeStatus() {
    const next = status.values.status as CaseStatus;
    if (!status.check({ status: !next && messages.required })) return;
    const saved = update((draft) => {
      draft.cases.find((x) => x.id === c.id)!.status = next;
    });
    if (saved) {
      toast(next === "Closed" ? "Case closed." : "Case marked as in progress.");
      status.setAll({ status: "" });
    }
  }

  return (
    <>
      <Panel title="Schedule hearing">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            schedule();
          }}
        >
          <div className="form-grid">
            <TextField form={hearing} name="date" label="Start date" type="date" />
            <TextField form={hearing} name="endDate" label="End date" type="date" />
            <TextField form={hearing} name="time" label="Hearing time" type="time" />
          </div>
          <button className="button">Schedule hearing</button>
        </form>
      </Panel>
      <Panel title="Update case status">
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            changeStatus();
          }}
        >
          <div className="form-grid">
            <Select
              form={status}
              name="status"
              label="Case status"
              options={[
                { value: "In progress", label: "Mark as in progress" },
                { value: "Closed", label: "Close case" },
              ]}
            />
          </div>
          <button className="button">Update status</button>
        </form>
      </Panel>
    </>
  );
}
