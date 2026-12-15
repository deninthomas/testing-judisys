"use client";

import { useRouter } from "next/navigation";
import { PasswordField } from "@/components/auth";
import { RadioGroup, Select, TextArea, TextField, useForm } from "@/components/form";
import { PageHead, Panel } from "@/components/ui";
import { CASE_TYPES, GENDERS, JUDGE_TYPES, nextId } from "@/lib/cases";
import { ageOn } from "@/lib/format";
import { useStore } from "@/lib/store";
import { isEmail, isPhone, isStrongPassword, messages } from "@/lib/validate";
import type { CaseType } from "@/lib/types";

export default function AddJudge() {
  const { db, session, update, toast } = useStore();
  const router = useRouter();
  const form = useForm({
    name: "",
    email: "",
    password: "",
    confirm: "",
    phone: "",
    dob: "",
    gender: "",
    address: "",
    type: "",
    specialisation: "",
    experience: "",
  });

  function submit() {
    const v = form.values;
    const ok = form.check({
      name: !v.name.trim() && messages.required,
      email: !isEmail(v.email)
        ? messages.email
        : db.judges.some((j) => j.email.toLowerCase() === v.email.trim().toLowerCase()) &&
          messages.emailTaken,
      password: !isStrongPassword(v.password) && messages.password,
      confirm: v.confirm !== v.password && messages.match,
      phone: !isPhone(v.phone) && messages.phone,
      dob: !v.dob ? messages.required : ageOn(v.dob) < 25 && "A judge must be at least 25 years old",
      gender: !v.gender && messages.required,
      address: !v.address.trim() && messages.required,
      type: !v.type && messages.required,
      specialisation: !v.specialisation && messages.required,
      experience: !v.experience.trim() && messages.required,
    });
    if (!ok) return;
    const { confirm, ...judge } = v;
    const saved = update((draft) => {
      draft.judges.push({
        ...judge,
        id: nextId(draft.judges, "J"),
        courtId: session!.id,
        name: v.name.trim(),
        email: v.email.trim(),
        phone: v.phone.trim(),
        specialisation: v.specialisation as CaseType,
        photo: "",
        active: true,
      });
    });
    if (saved) {
      toast("Judge added.");
      router.push("/court/judges");
    }
  }

  return (
    <>
      <PageHead title="Add judge" />
      <Panel>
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
            <PasswordField form={form} name="password" label="Enter password" hint={messages.password} />
            <PasswordField form={form} name="confirm" label="Confirm password" />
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
            <TextField form={form} name="experience" label="Experience" hint="For example, 12 years" />
          </div>
          <div className="actions">
            <button className="button">Add judge</button>
          </div>
        </form>
      </Panel>
    </>
  );
}
