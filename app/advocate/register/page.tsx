"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthPage, PasswordField } from "@/components/auth";
import { FileField, IMAGE_TYPES, Select, TextField, useForm } from "@/components/form";
import { CASE_TYPES, nextId } from "@/lib/cases";
import { today } from "@/lib/format";
import { useStore } from "@/lib/store";
import { isEmail, isPhone, isStrongPassword, messages } from "@/lib/validate";
import type { CaseType, StoredFile } from "@/lib/types";

export default function AdvocateRegister() {
  const { db, update, toast } = useStore();
  const router = useRouter();
  const form = useForm({
    name: "",
    email: "",
    password: "",
    confirm: "",
    dob: "",
    phone: "",
    license: "",
    barNumber: "",
    practice: "",
    experience: "",
    photo: null as StoredFile | null,
  });

  function submit() {
    const v = form.values;
    const age = Number(today().slice(0, 4)) - Number(v.dob.slice(0, 4));
    const years = Number(v.experience);
    const ok = form.check({
      name: !v.name.trim() && messages.required,
      email: !isEmail(v.email)
        ? messages.email
        : db.advocates.some((a) => a.email.toLowerCase() === v.email.trim().toLowerCase()) &&
          messages.emailTaken,
      password: !isStrongPassword(v.password) && messages.password,
      confirm: v.confirm !== v.password && messages.match,
      dob: !v.dob ? messages.required : age < 21 && "An advocate must be at least 21 years old",
      phone: !isPhone(v.phone) && messages.phone,
      license: !v.license.trim() && messages.required,
      barNumber: !/^\d{4,10}$/.test(v.barNumber.trim()) && "Enter the number using 4 to 10 digits",
      practice: !v.practice && messages.required,
      experience:
        (v.experience === "" || !Number.isInteger(years) || years < 0 || years > 60) &&
        "Enter whole years from 0 to 60",
      photo: !v.photo && messages.required,
    });
    if (!ok) return;

    const saved = update((draft) => {
      draft.advocates.push({
        id: nextId(draft.advocates, "A"),
        name: v.name.trim(),
        email: v.email.trim(),
        password: v.password,
        dob: v.dob,
        phone: v.phone.trim(),
        license: v.license.trim(),
        barNumber: v.barNumber.trim(),
        practice: v.practice as CaseType,
        experience: years,
        photo: v.photo!.data,
      });
    });
    if (saved) {
      toast("Registration complete. You can log in now.");
      router.push("/advocate/login");
    }
  }

  return (
    <AuthPage title="Advocate registration">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="form-grid">
          <TextField form={form} name="name" label="Advocate name" />
          <TextField form={form} name="email" label="Email id" type="email" />
          <PasswordField form={form} name="password" label="Enter password" hint={messages.password} />
          <PasswordField form={form} name="confirm" label="Confirm password" />
          <TextField form={form} name="dob" label="Date of birth" type="date" />
          <TextField form={form} name="phone" label="Phone number" numeric />
          <TextField form={form} name="license" label="Advocate license details" />
          <TextField form={form} name="barNumber" label="Bar council registration number" numeric />
          <Select form={form} name="practice" label="Type of advocate" options={CASE_TYPES} />
          <TextField form={form} name="experience" label="Years of experience" type="number" />
          <div className="wide">
            <FileField
              id="photo"
              label="Profile picture"
              accept={IMAGE_TYPES}
              value={form.values.photo}
              onChange={(f) => form.set("photo", f)}
              error={form.errors.photo}
            />
          </div>
        </div>
        <div className="actions">
          <button className="button">Register</button>
        </div>
      </form>
      <p className="auth-links">
        Already registered? <Link href="/advocate/login">Login</Link>
      </p>
    </AuthPage>
  );
}
