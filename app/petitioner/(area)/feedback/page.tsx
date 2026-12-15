"use client";

import { Select, TextArea, useForm } from "@/components/form";
import { Empty, PageHead, Panel } from "@/components/ui";
import { nextId } from "@/lib/cases";
import { formatStamp, timestamp } from "@/lib/format";
import { useStore } from "@/lib/store";
import { messages } from "@/lib/validate";

const LIMIT = 500;

export default function AddFeedback() {
  const { db, session, update, toast } = useStore();
  const form = useForm({ caseId: "", text: "" });
  const cases = db.cases.filter((c) => c.petitionerId === session!.id);
  const sent = db.feedback.filter((f) => f.petitionerId === session!.id).reverse();

  function submit() {
    const { caseId } = form.values;
    const text = form.values.text.trim();
    const ok = form.check({
      caseId: !caseId && messages.required,
      text: !text ? messages.required : text.length > LIMIT && `Use ${LIMIT} characters or fewer`,
    });
    if (!ok) return;
    const saved = update((draft) => {
      draft.feedback.push({
        id: nextId(draft.feedback, "F"),
        petitionerId: session!.id,
        caseId,
        text,
        at: timestamp(),
      });
    });
    if (saved) {
      toast("Feedback sent.");
      form.setAll({ caseId: "", text: "" });
    }
  }

  return (
    <>
      <PageHead title="Add feedback" />
      <Panel>
        {cases.length === 0 ? (
          <Empty>You can add feedback after you file a case.</Empty>
        ) : (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <Select
              form={form}
              name="caseId"
              label="Case"
              options={cases.map((c) => ({ value: c.id, label: `${c.id}: ${c.title}` }))}
            />
            <TextArea form={form} name="text" label="Feedback" hint={`Up to ${LIMIT} characters`} />
            <button className="button">Submit</button>
          </form>
        )}
      </Panel>
      {sent.length > 0 && (
        <Panel title="Feedback you sent">
          <ul className="plain-list">
            {sent.map((f) => (
              <li key={f.id}>
                <div>
                  {f.text}
                  <small>
                    Case {f.caseId}, {formatStamp(f.at)}
                  </small>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}
