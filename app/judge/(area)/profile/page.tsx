"use client";

import { useState } from "react";
import { Select, TextField, useForm } from "@/components/form";
import { Details, PageHead, Panel, Photo } from "@/components/ui";
import { CASE_TYPES } from "@/lib/cases";
import { ageOn, formatDate } from "@/lib/format";
import { useStore } from "@/lib/store";
import { isEmail, isPhone, messages } from "@/lib/validate";

export default function JudgeProfile() {
  const { db, session, update, toast } = useStore();
  const me = db.judges.find((j) => j.id === session!.id)!;
  const [editing, setEditing] = useState(false);
  const current = () => ({
    name: me.name,
    email: me.email,
    dob: me.dob,
    phone: me.phone,
    specialisation: me.specialisation,
    experience: me.experience,
  });
  const form = useForm(current());

  function submit() {
    const v = form.values;
    const email = v.email.trim().toLowerCase();
    const ok = form.check({
      name: !v.name.trim() && messages.required,
      email: !isEmail(v.email)
        ? messages.email
        : db.judges.some((j) => j.id !== me.id && j.email.toLowerCase() === email) &&
          messages.emailTaken,
      dob: !v.dob ? messages.required : ageOn(v.dob) < 25 && "A judge must be at least 25 years old",
      phone: !isPhone(v.phone) && messages.phone,
      specialisation: !v.specialisation && messages.required,
      experience: !v.experience.trim() && messages.required,
    });
    if (!ok) return;
    const saved = update((draft) => {
      Object.assign(draft.judges.find((j) => j.id === me.id)!, {
        ...v,
        name: v.name.trim(),
        email: v.email.trim(),
        phone: v.phone.trim(),
      });
    });
    if (saved) {
      toast("Profile updated.");
      setEditing(false);
    }
  }

  return (
    <>
      <PageHead title="Profile">
        {!editing && (
          <button
            className="button"
            onClick={() => {
              form.setAll(current());
              setEditing(true);
            }}
          >
            Edit
          </button>
        )}
      </PageHead>
      <Panel>
        {editing ? (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <div className="form-grid">
              <TextField form={form} name="name" label="Name" />
              <TextField form={form} name="email" label="Email id" type="email" />
              <TextField form={form} name="dob" label="Date of birth" type="date" />
              <TextField form={form} name="phone" label="Phone number" numeric />
              <Select form={form} name="specialisation" label="Specialisation" options={CASE_TYPES} />
              <TextField form={form} name="experience" label="Experience" />
            </div>
            <div className="actions">
              <button className="button">Update</button>
              <button type="button" className="button quiet" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="profile">
            <Photo src={me.photo} name={me.name} large />
            <Details
              items={[
                ["Judge name", me.name],
                ["Email id", me.email],
                ["Specialisation", me.specialisation],
                ["Experience", me.experience],
                ["Date of birth", formatDate(me.dob)],
                ["Phone number", me.phone],
              ]}
            />
          </div>
        )}
      </Panel>
    </>
  );
}
