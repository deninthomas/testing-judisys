"use client";

import Link from "next/link";
import { useState } from "react";
import { RadioGroup, Select, TextArea, TextField, useForm } from "@/components/form";
import { DataTable, Details, Modal, PageHead, Panel, Photo } from "@/components/ui";
import { CASE_TYPES, GENDERS, JUDGE_TYPES } from "@/lib/cases";
import { ageOn, formatDate } from "@/lib/format";
import { useStore } from "@/lib/store";
import { isEmail, isPhone, messages } from "@/lib/validate";
import type { Judge } from "@/lib/types";

export default function ViewJudges() {
  const { db, session, update, toast } = useStore();
  const [editing, setEditing] = useState<Judge | null>(null);

  function setActive(judge: Judge, active: boolean) {
    const saved = update((draft) => {
      draft.judges.find((j) => j.id === judge.id)!.active = active;
    });
    if (saved) toast(`${judge.name} is now ${active ? "active" : "inactive"}.`);
  }

  return (
    <>
      <PageHead title="Judges">
        <Link className="button" href="/court/judges/add">
          Add judge
        </Link>
      </PageHead>
      <Panel>
        <DataTable
          rows={db.judges.filter((j) => j.courtId === session!.id)}
          search={(j) => `${j.name} ${j.email} ${j.specialisation}`}
          searchLabel="Search judges"
          empty="No judges added yet."
          columns={[
            { label: "Judge name", sort: (j) => j.name, cell: (j) => j.name },
            { label: "Judge type", sort: (j) => j.type, cell: (j) => j.type },
            { label: "Specialisation", sort: (j) => j.specialisation, cell: (j) => j.specialisation },
          ]}
          card={(j) => (
            <>
              <header>
                <Photo src={j.photo} name={j.name} />
                <div>
                  <h2>{j.name}</h2>
                  <p>
                    {j.type}, {j.specialisation.toLowerCase()} cases
                  </p>
                </div>
                <button className="button quiet small" onClick={() => setEditing(j)}>
                  Edit
                </button>
              </header>
              <div className="toggle" role="group" aria-label={`Activate or deactivate ${j.name}`}>
                <button type="button" aria-pressed={j.active} onClick={() => setActive(j, true)}>
                  Active
                </button>
                <button type="button" aria-pressed={!j.active} onClick={() => setActive(j, false)}>
                  Inactive
                </button>
              </div>
              <Details
                items={[
                  ["Experience", j.experience],
                  ["Phone number", j.phone],
                  ["Email id", j.email],
                  ["DOB", formatDate(j.dob)],
                  ["Gender", j.gender],
                  ["Address", j.address],
                ]}
              />
            </>
          )}
        />
      </Panel>
      {editing && <EditJudge judge={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function EditJudge({ judge, onClose }: { judge: Judge; onClose: () => void }) {
  const { db, update, toast } = useStore();
  const form = useForm(judge);

  function submit() {
    const v = form.values;
    const email = v.email.trim().toLowerCase();
    const ok = form.check({
      name: !v.name.trim() && messages.required,
      email: !isEmail(v.email)
        ? messages.email
        : db.judges.some((j) => j.id !== judge.id && j.email.toLowerCase() === email) &&
          messages.emailTaken,
      phone: !isPhone(v.phone) && messages.phone,
      dob: !v.dob ? messages.required : ageOn(v.dob) < 25 && "A judge must be at least 25 years old",
      address: !v.address.trim() && messages.required,
      type: !v.type && messages.required,
      specialisation: !v.specialisation && messages.required,
      experience: !v.experience.trim() && messages.required,
    });
    if (!ok) return;
    const saved = update((draft) => {
      Object.assign(draft.judges.find((j) => j.id === judge.id)!, {
        name: v.name.trim(),
        email: v.email.trim(),
        phone: v.phone.trim(),
        dob: v.dob,
        address: v.address.trim(),
        type: v.type,
        specialisation: v.specialisation,
        experience: v.experience.trim(),
      });
    });
    if (saved) {
      toast("Judge details updated.");
      onClose();
    }
  }

  return (
    <Modal title={`Edit ${judge.name}`} onClose={onClose}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="form-grid">
          <TextField form={form} name="name" label="Judge name" />
          <TextField form={form} name="email" label="Email id" type="email" />
          <TextField form={form} name="phone" label="Phone number" numeric />
          <TextField form={form} name="dob" label="DOB" type="date" />
          <div className="wide">
            <RadioGroup form={form} name="gender" label="Gender" options={GENDERS} />
          </div>
          <div className="wide">
            <TextArea form={form} name="address" label="Address" />
          </div>
          <Select form={form} name="type" label="Judge type" options={JUDGE_TYPES} />
          <Select form={form} name="specialisation" label="Specialisation" options={CASE_TYPES} />
          <TextField form={form} name="experience" label="Experience" />
        </div>
        <div className="actions">
          <button className="button">Update</button>
          <button type="button" className="button quiet" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
