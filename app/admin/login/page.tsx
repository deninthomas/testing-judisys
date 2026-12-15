"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthPage, PasswordInput } from "@/components/auth";
import { TextField, useForm } from "@/components/form";
import { passwordMatches } from "@/lib/password";
import { useStore } from "@/lib/store";
import { messages } from "@/lib/validate";

export default function AdminLogin() {
  const { db, signIn } = useStore();
  const router = useRouter();
  const [shown, setShown] = useState(false);
  const [problem, setProblem] = useState("");
  const form = useForm({ username: "", password: "" });

  async function submit() {
    const { username, password } = form.values;
    setProblem("");
    const ok = form.check({
      username: !username.trim() && messages.required,
      password: !password && messages.required,
    });
    if (!ok) return;
    if (
      username.trim() !== db.admin.username ||
      !(await passwordMatches(db.admin.password, password))
    ) {
      setProblem("The username or password is not correct.");
      setShown(true);
      return;
    }
    signIn({ role: "admin", id: "admin", name: "Admin" });
    router.push("/admin");
  }

  return (
    <AuthPage title="Admin login">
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
        <TextField form={form} name="username" label="Username" />
        <PasswordInput
          id="password"
          label="Password"
          value={form.values.password}
          onChange={(v) => form.set("password", v)}
          shown={shown}
          onShown={setShown}
          error={form.errors.password}
        />
        <div className="actions">
          <button className="button">Login</button>
        </div>
      </form>
    </AuthPage>
  );
}
