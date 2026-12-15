"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthPage, PasswordField } from "@/components/auth";
import { TextArea, TextField, useForm } from "@/components/form";
import { nextId } from "@/lib/cases";
import { today } from "@/lib/format";
import { useStore } from "@/lib/store";
import { isEmail, isPhone, isStrongPassword, messages } from "@/lib/validate";

const COURT_TYPES = ["District", "High", "Family"];

export default function CourtRegister() {
  const { db, update, toast } = useStore();
  const router = useRouter();
  const form = useForm({
    name: "",
    type: "",
    jurisdiction: "",
    address: "",
    phone: "",
    email: "",
    password: "",
    confirm: "",
    opens: "",
    closes: "",
    established: "",
  });

  function submit() {
    const v = form.values;
    const ok = form.check({
      name: !v.name.trim() && messages.required,
      type: !COURT_TYPES.includes(v.type.trim()) && "Enter District, High or Family",
      jurisdiction: !v.jurisdiction.trim() && messages.required,
      address: !v.address.trim() && messages.required,
      phone: !isPhone(v.phone) && messages.phone,
      email: !isEmail(v.email)
        ? messages.email
        : db.courts.some((c) => c.email.toLowerCase() === v.email.trim().toLowerCase()) &&
          messages.emailTaken,
      password: !isStrongPassword(v.password) && messages.password,
      confirm: v.confirm !== v.password && messages.match,
      opens: !v.opens && messages.required,
      closes: !v.closes ? messages.required : v.closes === v.opens && "End time must be after start time",
      established: !v.established
        ? messages.required
        : v.established > today() && "The date cannot be in the future",
    });
    if (!ok) return;

    const { confirm, ...court } = v;
    const saved = update((draft) => {
      draft.courts.push({
        ...court,
        id: nextId(draft.courts, "C"),
        name: v.name.trim(),
        type: v.type.trim(),
        email: v.email.trim(),
        phone: v.phone.trim(),
      });
    });
    if (saved) {
      toast("Registration complete. You can log in now.");
      router.push("/court/login");
    }
  }

  return (
    <AuthPage title="Court office registration">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="form-grid">
          <TextField form={form} name="name" label="Name" />
          <TextField form={form} name="type" label="Court type" options={COURT_TYPES} hint="District, High or Family" />
          <TextField form={form} name="jurisdiction" label="Court jurisdiction" />
          <TextField form={form} name="phone" label="Contact number" numeric />
          <div className="wide">
            <TextArea form={form} name="address" label="Address" hint="Street, city and postal code" />
          </div>
          <TextField form={form} name="email" label="Email id" type="email" />
          <TextField form={form} name="established" label="Established date" type="date" />
          <PasswordField form={form} name="password" label="Enter password" hint={messages.password} />
          <PasswordField form={form} name="confirm" label="Confirm password" />
          <TextField form={form} name="opens" label="Operating hours: start time" type="time" />
          <TextField form={form} name="closes" label="Operating hours: end time" type="time" />
        </div>
        <div className="actions">
          <button className="button">Register</button>
        </div>
      </form>
      <p className="auth-links">
        Already registered? <Link href="/court/login">Login</Link>
      </p>
    </AuthPage>
  );
}
