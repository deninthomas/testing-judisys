"use client";

import { FileField, Select, TextField, useForm } from "@/components/form";
import { PageHead, Panel } from "@/components/ui";
import { EVIDENCE_CATEGORIES, EVIDENCE_TYPES, nextId, nameOf } from "@/lib/cases";
import { today } from "@/lib/format";
import { useStore } from "@/lib/store";
import { messages } from "@/lib/validate";
import type { StoredFile } from "@/lib/types";

const blank = () => ({
  caseId: "",
  title: "",
  type: "",
  category: "",
  createdOn: "",
  submittedOn: today(),
  file: null as StoredFile | null,
});

export default function AddEvidence() {
  const { db, session, update, toast } = useStore();
  const form = useForm(blank());
  const v = form.values;
  const cases = db.cases.filter((c) => c.advocateId === session!.id && c.request === "Accepted");
  const c = cases.find((item) => item.id === v.caseId.trim());
  const needsFile = v.type !== "Physical" && v.type !== "Testimony";

  function submit() {
    const ok = form.check({
      caseId: !v.caseId.trim() ? messages.required : !c && "You have no accepted case with this id",
      title: !v.title.trim() && messages.required,
      type: !v.type && messages.required,
      category: !v.category && messages.required,
      createdOn: !v.createdOn
        ? messages.required
        : v.createdOn > today() && "The date cannot be in the future",
      submittedOn: !v.submittedOn
        ? messages.required
        : v.submittedOn > today() && "The date cannot be in the future",
      file: needsFile && !v.file && messages.required,
    });
    if (!ok || !c) return;
    const saved = update((draft) => {
      draft.cases
        .find((item) => item.id === c.id)!
        .evidence.push({
          id: nextId(draft.cases.flatMap((item) => item.evidence), "E"),
          title: v.title.trim(),
          type: v.type,
          category: v.category,
          createdOn: v.createdOn,
          submittedOn: v.submittedOn,
          file: v.file,
        });
    });
    if (saved) {
      toast(`Evidence added to case ${c.id}.`);
      form.setAll(blank());
    }
  }

  const filled = (label: string, value?: string) => (
    <div className="field">
      <label>
        {label}
        <input readOnly value={value ?? ""} />
      </label>
    </div>
  );

  return (
    <>
      <PageHead title="Add evidence" />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Panel title="Case">
          <div className="form-grid">
            <TextField
              form={form}
              name="caseId"
              label="Case id"
              numeric
              options={cases.map((item) => item.id)}
              hint="The other case fields fill in from the case id"
            />
            {filled("Case title", c?.title)}
            {filled("Petitioner name", c?.name)}
            {filled("Court name", c && nameOf(db.courts, c.courtId))}
            {filled("Judge's name", c && nameOf(db.judges, c.judgeId))}
          </div>
        </Panel>
        <Panel title="Evidence details">
          <div className="form-grid">
            <div className="wide">
              <TextField form={form} name="title" label="Evidence title or description" />
            </div>
            <Select form={form} name="type" label="Evidence type" options={EVIDENCE_TYPES} />
            <Select form={form} name="category" label="Evidence category" options={EVIDENCE_CATEGORIES} />
            <TextField form={form} name="createdOn" label="Date of evidence creation" type="date" />
            <TextField form={form} name="submittedOn" label="Evidence submission date" type="date" />
            <div className="wide">
              <FileField
                id="file"
                label={needsFile ? "Evidence file" : "Evidence file (optional)"}
                value={v.file}
                onChange={(f) => form.set("file", f)}
                error={form.errors.file}
              />
            </div>
          </div>
          <div className="actions">
            <button className="button">Add evidence</button>
          </div>
        </Panel>
      </form>
    </>
  );
}
