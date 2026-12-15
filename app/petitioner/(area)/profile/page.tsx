"use client";

import { useState } from "react";
import { FileField, IMAGE_TYPES, TextArea, TextField, useForm } from "@/components/form";
import { Details, PageHead, Panel, Photo } from "@/components/ui";
import { useStore } from "@/lib/store";
import { isEmail, isPhone, messages } from "@/lib/validate";
import type { StoredFile } from "@/lib/types";

export default function PetitionerProfile() {
  const { db, session, update, toast } = useStore();
  const me = db.petitioners.find((p) => p.id === session!.id)!;
  const [editing, setEditing] = useState(false);
  const form = useForm({
    name: me.name,
    email: me.email,
    address: me.address,
    phone: me.phone,
    photo: null as StoredFile | null,
  });

  function submit() {
    const v = form.values;
    const email = v.email.trim().toLowerCase();
    const ok = form.check({
      name: !v.name.trim() && messages.required,
      email: !isEmail(v.email)
        ? messages.email
        : db.petitioners.some((p) => p.id !== me.id && p.email.toLowerCase() === email) &&
          messages.emailTaken,
      address: !v.address.trim() && messages.required,
      phone: !isPhone(v.phone) && messages.phone,
    });
    if (!ok) return;
    const saved = update((draft) => {
      const p = draft.petitioners.find((item) => item.id === me.id)!;
      p.name = v.name.trim();
      p.email = v.email.trim();
      p.address = v.address.trim();
      p.phone = v.phone.trim();
      if (v.photo) p.photo = v.photo.data;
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
          <button className="button" onClick={() => setEditing(true)}>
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
              <div className="wide">
                <TextArea form={form} name="address" label="Address" />
              </div>
              <TextField form={form} name="phone" label="Phone number" numeric />
              <FileField
                id="photo"
                label="Photo"
                accept={IMAGE_TYPES}
                value={form.values.photo}
                onChange={(f) => form.set("photo", f)}
              />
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
                ["Name", me.name],
                ["Email id", me.email],
                ["Phone number", me.phone],
                ["Aadhaar card number", me.aadhaar],
                ["Address", me.address],
              ]}
            />
          </div>
        )}
      </Panel>
    </>
  );
}
