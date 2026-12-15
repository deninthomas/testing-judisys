"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";
import { TextField, useForm } from "@/components/form";
import type { Form } from "@/components/form";
import { ROLE_LABEL } from "@/components/shell";
import { passwordMatches } from "@/lib/password";
import { useStore } from "@/lib/store";
import { isEmail, messages } from "@/lib/validate";
import type { Database, Role } from "@/lib/types";

export function AuthPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="auth">
      <div className="auth-side">
        <Link href="/" className="brand">
          <img src="/images/logo.svg" alt="" width={36} height={36} />
          JudiSys
        </Link>
        <img src="/images/courthouse.svg" alt="" />
      </div>
      <main className="auth-main">
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}

export function PasswordInput({
  id,
  label,
  value,
  onChange,
  shown,
  onShown,
  error,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  shown: boolean;
  onShown: (shown: boolean) => void;
  error?: string | false;
  hint?: string;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="password">
        <input
          id={id}
          type={shown ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          autoComplete="off"
        />
        <button
          type="button"
          aria-label={shown ? "Hide password" : "Show password"}
          onClick={() => onShown(!shown)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
            {!shown && <path d="M4 20L20 4" />}
          </svg>
        </button>
      </div>
      {hint && !error && <p className="hint">{hint}</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}

export function PasswordField<T>({
  form,
  name,
  label,
  hint,
}: {
  form: Form<T>;
  name: keyof T & string;
  label: string;
  hint?: string;
}) {
  const [shown, setShown] = useState(false);
  return (
    <PasswordInput
      id={name}
      label={label}
      hint={hint}
      value={String(form.values[name] ?? "")}
      onChange={(v) => form.set(name, v as T[typeof name])}
      shown={shown}
      onShown={setShown}
      error={form.errors[name]}
    />
  );
}

type AccountRole = Exclude<Role, "admin">;

const MIN_PASSWORD: Record<AccountRole, number> = {
  petitioner: 8,
  advocate: 8,
  court: 6,
  judge: 8,
};

function accounts(db: Database, role: AccountRole) {
  return {
    petitioner: db.petitioners,
    advocate: db.advocates,
    court: db.courts,
    judge: db.judges,
  }[role];
}

const sameEmail = (a: string, b: string) => a.toLowerCase() === b.trim().toLowerCase();

export function LoginPage({ role }: { role: AccountRole }) {
  const { db, signIn } = useStore();
  const router = useRouter();
  const [resetting, setResetting] = useState(false);
  const [problem, setProblem] = useState("");
  const form = useForm({ email: "", password: "" });

  if (resetting) return <ResetPassword role={role} onDone={() => setResetting(false)} />;

  async function submit() {
    const { email, password } = form.values;
    setProblem("");
    if (!form.check({ email: !email.trim() && messages.required, password: !password && messages.required }))
      return;
    const account = accounts(db, role).find((a) => sameEmail(a.email, email));
    if (!account || !(await passwordMatches(account.password, password))) {
      setProblem("The email or password is not correct.");
      return;
    }
    if ("status" in account && account.status !== "Approved") {
      setProblem(
        account.status === "Pending"
          ? "Your registration is waiting for admin approval."
          : "Your registration was rejected by the admin.",
      );
      return;
    }
    signIn({ role, id: account.id, name: account.name });
    router.push(`/${role}`);
  }

  return (
    <AuthPage title={`${ROLE_LABEL[role]} login`}>
      <form
        className="narrow"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {problem && (
          <p className="form-error" role="alert">
            {problem}
          </p>
        )}
        <TextField form={form} name="email" label="Email id" type="email" />
        <PasswordField form={form} name="password" label="Password" />
        <p>
          <button type="button" className="link" onClick={() => setResetting(true)}>
            Forgot password?
          </button>
        </p>
        <div className="actions">
          <button className="button">Login</button>
        </div>
      </form>
      {role !== "judge" && (
        <p className="auth-links">
          New to JudiSys? <Link href={`/${role}/register`}>Register</Link>
        </p>
      )}
    </AuthPage>
  );
}

function ResetPassword({ role, onDone }: { role: AccountRole; onDone: () => void }) {
  const { db, update, toast } = useStore();
  const form = useForm({ email: "", password: "", confirm: "" });

  function submit() {
    const { email, password, confirm } = form.values;
    const account = accounts(db, role).find((a) => sameEmail(a.email, email));
    const strong = password.length >= MIN_PASSWORD[role] && /[a-z]/i.test(password) && /\d/.test(password);
    const ok = form.check({
      email: !isEmail(email) ? messages.email : !account && "No account uses this email",
      password: !strong && messages.password,
      confirm: confirm !== password && messages.match,
    });
    if (!ok || !account) return;
    const saved = update((draft) => {
      accounts(draft, role).find((a) => a.id === account.id)!.password = password;
    });
    if (saved) {
      toast("Password changed. Log in with the new password.");
      onDone();
    }
  }

  return (
    <AuthPage title="Set a new password">
      <form
        className="narrow"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <TextField form={form} name="email" label="Registered email id" type="email" />
        <PasswordField form={form} name="password" label="Enter new password" />
        <PasswordField form={form} name="confirm" label="Confirm password" />
        <div className="actions">
          <button className="button">Submit</button>
          <button type="button" className="button quiet" onClick={onDone}>
            Back to login
          </button>
        </div>
      </form>
    </AuthPage>
  );
}
