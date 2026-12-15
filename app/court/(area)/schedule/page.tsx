"use client";

import { Select, TextField, useForm } from "@/components/form";
import { Details, PageHead, Panel } from "@/components/ui";
import { addHearing, notify } from "@/lib/cases";
import { formatDate, formatTime, today } from "@/lib/format";
import { useStore } from "@/lib/store";
import { messages } from "@/lib/validate";

export default function ScheduleJudge() {
  const { db, session, update, toast } = useStore();
  const court = db.courts.find((item) => item.id === session!.id)!;
  const blank = { caseId: "", judgeId: "", room: "", date: "", time: "", location: court.name };
  const form = useForm(blank);
  const v = form.values;

  const cases = db.cases.filter(
    (c) =>
      c.request === "Accepted" && c.status !== "Closed" && (!c.courtId || c.courtId === court.id),
  );
  const judges = db.judges.filter((j) => j.courtId === court.id);
  const c = cases.find((item) => item.id === v.caseId);
  const judge = judges.find((j) => j.id === v.judgeId);

  function submit() {
    const room = v.room.trim();
    const booked = db.cases.some(
      (item) =>
        item.judgeId === v.judgeId &&
        item.hearings.some(
          (h) =>
            h.date === v.date &&
            h.time === v.time &&
            h.room.toLowerCase() === room.toLowerCase(),
        ),
    );
    const ok = form.check({
      caseId: !v.caseId && messages.required,
      judgeId: !v.judgeId && messages.required,
      room: !room && messages.required,
      date: !v.date ? messages.required : v.date < today() && "Choose today or a later date",
      time: !v.time
        ? messages.required
        : v.time < court.opens || v.time >= court.closes
          ? `Choose a time from ${formatTime(court.opens)} to ${formatTime(court.closes)}`
          : booked && "This judge already has a hearing at this time",
      location: !v.location.trim() && messages.required,
    });
    if (!ok || !c || !judge) return;

    const saved = update((draft) => {
      const item = draft.cases.find((x) => x.id === c.id)!;
      item.courtId = court.id;
      item.judgeId = judge.id;
      const hearingId = addHearing(draft, item, {
        date: v.date,
        endDate: v.date,
        time: v.time,
        room,
        location: v.location.trim(),
      });
      const key = `hearing-${item.id}-${hearingId}`;
      const day = new Date(`${v.date}T00:00`).toLocaleDateString("en-US", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      notify(
        draft,
        `judge:${judge.id}`,
        key,
        `Case ${item.id}, "${item.title}" (${item.type}, filed by ${item.name}), is scheduled before you on ${day} at ${formatTime(v.time)} in ${room}.`,
      );
      const text = `A hearing for "${item.title}" is scheduled on ${formatDate(v.date)} at ${formatTime(v.time)}.`;
      notify(draft, `petitioner:${item.petitionerId}`, key, text);
      notify(draft, `advocate:${item.advocateId}`, key, text);
    });
    if (saved) {
      toast(`Hearing scheduled. ${judge.name} has been notified.`);
      form.setAll(blank);
    }
  }

  return (
    <>
      <PageHead title="Schedule judge" />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Panel>
          <div className="form-grid">
            <Select
              form={form}
              name="caseId"
              label="Case number"
              options={cases.map((item) => ({ value: item.id, label: `${item.id}: ${item.title}` }))}
            />
            <Select
              form={form}
              name="judgeId"
              label="Judge"
              hint="A judge can hear one case at a time"
              options={judges.map((j) => ({
                value: j.id,
                label: `${j.name} (${j.id}), ${j.specialisation}`,
              }))}
            />
            <TextField form={form} name="date" label="Hearing date" type="date" />
            <TextField form={form} name="time" label="Hearing time" type="time" />
            <TextField form={form} name="room" label="Court room number" hint="For example, Court room 2" />
            <TextField form={form} name="location" label="Hearing location" />
          </div>
        </Panel>
        <Panel title="Case details">
          {c ? (
            <Details
              items={[
                ["Case title", c.title],
                ["Case type", c.type],
                ["Name of the petitioner", c.name],
                ["Hearing location", v.location],
                ["Judge", judge?.name ?? "Not chosen"],
                ["Judge id", judge?.id ?? "Not chosen"],
              ]}
            />
          ) : (
            <p>Choose a case to see its details.</p>
          )}
          <div className="actions">
            <button className="button">Schedule</button>
          </div>
        </Panel>
      </form>
    </>
  );
}
