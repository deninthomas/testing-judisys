"use client";

import { useState } from "react";
import { TextField, useForm } from "@/components/form";
import { Details, PageHead, Panel, Photo } from "@/components/ui";
import { ageOn, formatDate } from "@/lib/format";
import { useStore } from "@/lib/store";
import { isEmail, isPhone, messages } from "@/lib/validate";

export default function AdvocateProfile() {
  const { db, session, update, toast } = useStore();
  const me = db.advocates.find((a) => a.id === session!.id)!;
  const [editing, setEditing] = useState(false);
  const current = () => ({
    name: me.name,
    email: me.email,
    dob: me.dob,
    phone: me.phone,
    barNumber: me.barNumber,
    experience: String(me.experience),
  });
  const form = useForm(current());

  function submit() {
    const v = form.values;
    const email = v.email.trim().toLowerCase();
    const ok = form.check({
      name: !v.name.trim() && messages.required,
      email: !isEmail(v.email)
        ? messages.email
        : db.advocates.some((a) => a.id !== me.id && a.email.toLowerCase() === email) &&
          messages.emailTaken,
      dob: !v.dob ? messages.required : ageOn(v.dob) < 21 && "An advocate must be at least 21 years old",
      phone: !isPhone(v.phone) && messages.phone,
      barNumber: !/^\d{4,10}$/.test(v.barNumber.trim()) && "Enter the number using 4 to 10 digits",
      experience: !Number.isInteger(Number(v.experience || NaN)) && "Enter whole years",
    });
    if (!ok) return;
    const saved = update((draft) => {
      Object.assign(draft.advocates.find((a) => a.id === me.id)!, {
        name: v.name.trim(),
        email: v.email.trim(),
        dob: v.dob,
        phone: v.phone.trim(),
        barNumber: v.barNumber.trim(),
        experience: Number(v.experience),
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
              <TextField form={form} name="barNumber" label="Bar council registration number" numeric />
              <TextField form={form} name="experience" label="Years of experience" type="number" />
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
                ["Advocate name", me.name],
                ["Email id", me.email],
                ["Date of birth", formatDate(me.dob)],
                ["Phone number", me.phone],
                ["Type of advocate", me.practice],
                ["Advocate license details", me.license],
                ["Bar council registration number", me.barNumber],
                ["Years of experience", String(me.experience)],
              ]}
            />
          </div>
        )}
      </Panel>
    </>
  );
}
