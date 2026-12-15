"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import { prepareFile } from "@/lib/files";
import { formatSize } from "@/lib/format";
import type { StoredFile } from "@/lib/types";

type Errors = Record<string, string | false | undefined>;

export interface Form<T> {
  values: T;
  errors: Errors;
  set: <K extends keyof T>(name: K, value: T[K]) => void;
  setAll: (values: T) => void;
  check: (errors: Errors) => boolean;
}

export function useForm<T extends object>(initial: T): Form<T> {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Errors>({});
  return {
    values,
    errors,
    set: (name, value) => {
      setValues((old) => ({ ...old, [name]: value }));
      setErrors((old) => ({ ...old, [name]: undefined }));
    },
    setAll: (next) => {
      setValues(next);
      setErrors({});
    },
    check: (next) => {
      setErrors(next);
      const ok = !Object.values(next).some(Boolean);
      if (!ok) {
        requestAnimationFrame(() =>
          document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
        );
      }
      return ok;
    },
  };
}

interface FieldProps<T> {
  form: Form<T>;
  name: keyof T & string;
  label: string;
  id?: string;
  hint?: string;
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string | false;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && !error && <p className="hint">{hint}</p>}
      {error && (
        <p className="error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField<T>({
  form,
  name,
  label,
  id = name,
  hint,
  type = "text",
  options,
  readOnly,
  numeric,
}: FieldProps<T> & {
  type?: string;
  options?: string[];
  readOnly?: boolean;
  numeric?: boolean;
}) {
  const error = form.errors[name];
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        name={name}
        type={type}
        value={String(form.values[name] ?? "")}
        onChange={(e) => form.set(name, e.target.value as T[typeof name])}
        inputMode={numeric ? "numeric" : undefined}
        list={options ? `${id}-options` : undefined}
        readOnly={readOnly}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {options && (
        <datalist id={`${id}-options`}>
          {options.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
      )}
    </Field>
  );
}

export function TextArea<T>({ form, name, label, id = name, hint }: FieldProps<T>) {
  const error = form.errors[name];
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        name={name}
        rows={4}
        value={String(form.values[name] ?? "")}
        onChange={(e) => form.set(name, e.target.value as T[typeof name])}
        aria-invalid={Boolean(error)}
      />
    </Field>
  );
}

export function Select<T>({
  form,
  name,
  label,
  id = name,
  hint,
  options,
  placeholder = "Choose one",
}: FieldProps<T> & { options: (string | { value: string; label: string })[]; placeholder?: string }) {
  const error = form.errors[name];
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <select
        id={id}
        name={name}
        value={String(form.values[name] ?? "")}
        onChange={(e) => form.set(name, e.target.value as T[typeof name])}
        aria-invalid={Boolean(error)}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const option = typeof o === "string" ? { value: o, label: o } : o;
          return (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          );
        })}
      </select>
    </Field>
  );
}

export function RadioGroup<T>({
  form,
  name,
  label,
  options,
}: FieldProps<T> & { options: string[] }) {
  return (
    <fieldset className="field radio-group">
      <legend>{label}</legend>
      {options.map((o) => (
        <label key={o}>
          <input
            type="radio"
            name={name}
            checked={form.values[name] === o}
            onChange={() => form.set(name, o as T[typeof name])}
          />
          {o}
        </label>
      ))}
      {form.errors[name] && <p className="error">{form.errors[name]}</p>}
    </fieldset>
  );
}

export const IMAGE_TYPES = [".jpg", ".jpeg", ".png", ".webp", ".svg"];
export const EVIDENCE_FILE_TYPES = [...IMAGE_TYPES, ".pdf", ".doc", ".docx", ".txt", ".mp3", ".mp4"];

export function FileField({
  id,
  label,
  value,
  onChange,
  accept = EVIDENCE_FILE_TYPES,
  error,
  hint,
}: {
  id: string;
  label: string;
  value: StoredFile | null;
  onChange: (file: StoredFile | null) => void;
  accept?: string[];
  error?: string | false;
  hint?: string;
}) {
  const [problem, setProblem] = useState("");

  async function pick(file?: File) {
    if (!file) return;
    const name = file.name.toLowerCase();
    if (!accept.some((ext) => name.includes(ext))) {
      setProblem(`This file type is not allowed. Use ${accept.join(", ")}`);
      return;
    }
    setProblem("");
    try {
      const ready = await prepareFile(file);
      if (ready) onChange(ready);
      else setProblem("The file is larger than 800 KB. Choose a smaller one");
    } catch {
      setProblem("The file could not be read. Try again");
    }
  }

  return (
    <Field
      id={id}
      label={label}
      error={problem || error}
      hint={hint ?? "Large photos are made smaller for you. Other files up to 800 KB"}
    >
      <div className={value ? "upload filled" : "upload"}>
        {value?.data.startsWith("data:image") ? <img src={value.data} alt="" /> : <Icon name="upload" />}
        <span>{value ? "Choose a different file" : "Choose a file or drop it here"}</span>
        <input
          id={id}
          type="file"
          aria-invalid={Boolean(problem || error)}
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {value && (
        <p className="picked-file">
          {value.name} ({formatSize(value.size)})
          <button type="button" className="link" onClick={() => onChange(null)}>
            Remove
          </button>
        </p>
      )}
    </Field>
  );
}
