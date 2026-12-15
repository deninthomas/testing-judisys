"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthPage, PasswordField } from "@/components/auth";
import { FileField, IMAGE_TYPES, TextArea, TextField, useForm } from "@/components/form";
import { nextId } from "@/lib/cases";
import { useStore } from "@/lib/store";
import { isEmail, isPin, isStrongPassword, messages } from "@/lib/validate";
import type { StoredFile } from "@/lib/types";

export default function PetitionerRegister() {
  const { db, update, toast } = useStore();
  const router = useRouter();
  const form = useForm({
    name: "",
    email: "",
    password: "",
    confirm: "",
    phone: "",
    address: "",
    pin: "",
    photo: null as StoredFile | null,
    aadhaar: "",
  });

  function submit() {
    const v = form.values;
    const ok = form.check({
      name: !v.name.trim() && messages.required,
      email: !isEmail(v.email)
        ? messages.email
        : db.petitioners.some((p) => p.email === v.email.trim()) && messages.emailTaken,
      password: !isStrongPassword(v.password) && messages.password,
      confirm: v.confirm.toLowerCase() !== v.password.toLowerCase() && messages.match,
      phone: !/^[6-9]\d{9}/.test(v.phone.trim()) && messages.phone,
      address: !v.address.trim() && messages.required,
      pin: !isPin(v.pin) && messages.pin,
      photo: !v.photo && messages.required,
      aadhaar: !/^\d{11,12}$/.test(v.aadhaar.trim()) && messages.aadhaar,
    });
    if (!ok) return;

    const saved = update((draft) => {
      draft.petitioners.push({
        id: nextId(draft.petitioners, "P"),
        name: v.name.trim(),
        email: v.email.trim(),
        password: v.password.trim(),
        phone: v.phone.trim(),
        address: v.address.trim(),
        pin: v.pin.trim(),
        aadhaar: v.aadhaar.trim(),
        photo: v.photo!.data,
        dob: "",
        gender: "",
        status: "Pending",
      });
    });
    if (saved) {
      toast("Registration sent. You can log in once the admin approves it.");
      router.push("/petitioner/login");
    }
  }

  return (
    <AuthPage title="Petitioner registration">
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
          <PasswordField form={form} name="password" label="Enter password" hint={messages.password} />
          <PasswordField form={form} name="confirm" label="Confirm password" />
          <TextField form={form} name="phone" label="Phone number" numeric />
          <TextField form={form} name="aadhaar" id="phone" label="Aadhaar card number" numeric />
          <div className="wide">
            <TextArea form={form} name="address" label="Address" />
          </div>
          <TextField form={form} name="pin" label="Pin code" numeric />
          <FileField
            id="photo"
            label="Photo"
            accept={IMAGE_TYPES}
            value={form.values.photo}
            onChange={(f) => form.set("photo", f)}
            error={form.errors.photo}
          />
        </div>
        <div className="actions">
          <button className="button">Register</button>
        </div>
      </form>
      <p className="auth-links">
        Already registered? <Link href="/petitioner/login">Login</Link>
      </p>
    </AuthPage>
  );
}
