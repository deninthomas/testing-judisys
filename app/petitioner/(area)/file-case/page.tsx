"use client";

import { useRouter } from "next/navigation";
import { FileField, Select, TextArea, TextField, useForm } from "@/components/form";
import { PageHead, Panel } from "@/components/ui";
import { CASE_TYPES, GENDERS, nextId, notify } from "@/lib/cases";
import { today } from "@/lib/format";
import { useStore } from "@/lib/store";
import { isEmail, isPhone, messages } from "@/lib/validate";
import type { CaseType, StoredFile } from "@/lib/types";

const ID_TYPES = [".pdf", ".jpg", ".jpeg", ".png"];

export default function FileCase() {
  const { db, session, update, toast } = useStore();
  const router = useRouter();
  const me = db.petitioners.find((p) => p.id === session!.id)!;
  const form = useForm({
    name: me.name,
    dob: me.dob,
    gender: me.gender,
    address: me.address,
    phone: me.phone,
    email: me.email,
    identification: null as StoredFile | null,
    title: "",
    type: "",
    description: "",
    filingDate: today(),
    evidence: null as StoredFile | null,
    advocateId: "",
  });
  const v = form.values;
  const advocates = db.advocates.filter((a) => a.practice === v.type);

  function save() {
    const saved = update((draft) => {
      const id = nextId(draft.cases);
      const { evidence, ...details } = v;
      draft.cases.push({
        ...details,
        id,
        petitionerId: me.id,
        title: v.title.trim(),
        description: v.description.trim(),
        type: v.type as CaseType,
        courtId: "",
        judgeId: "",
        request: "Pending",
        status: "Open",
        hearings: [],
        orders: [],
        evidence: evidence
          ? [
              {
                id: nextId(draft.cases.flatMap((c) => c.evidence), "E"),
                title: "Evidence filed with the case",
                type: "Document",
                category: "Primary evidence",
                createdOn: v.filingDate,
                submittedOn: today(),
                file: evidence,
              },
            ]
          : [],
      });
      const p = draft.petitioners.find((item) => item.id === me.id)!;
      p.dob = v.dob;
      p.gender = v.gender;
      notify(
        draft,
        `advocate:${v.advocateId}`,
        `request-${id}`,
        `${v.name} sent you a case request: "${v.title.trim()}".`,
      );
    });
    if (saved) {
      toast("Case filed. The advocate has been asked to accept it.");
      router.push("/petitioner/cases");
    }
  }

  function submit() {
    const ok = form.check({
      name: !v.name.trim() && messages.required,
      dob: !v.dob ? messages.required : v.dob >= today() && "Enter a date in the past",
      gender: !v.gender.trim() && messages.required,
      address: !v.address.trim() && messages.required,
      phone: !isPhone(v.phone) && messages.phone,
      email: !isEmail(v.email) && messages.email,
      identification: !v.identification && messages.required,
      title: !v.title.trim() && messages.required,
      type: !v.type && messages.required,
      description: !v.description.trim() && messages.required,
      filingDate: !v.filingDate && messages.required,
      advocateId: !v.advocateId && messages.required,
    });
    if (ok) setTimeout(save, 700);
  }

  return (
    <>
      <PageHead title="File a case" />
      <p className="lead">
        Three short steps. Your saved details are already filled in, so check them and carry on.
      </p>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Panel title="1. Your details">
          <div className="form-grid">
            <TextField form={form} name="name" label="Name" />
            <TextField form={form} name="dob" label="DOB" type="date" />
            <TextField form={form} name="gender" label="Gender" options={GENDERS} />
            <TextField form={form} name="phone" label="Phone number" numeric />
            <div className="wide">
              <TextArea form={form} name="address" label="Address" />
            </div>
            <TextField form={form} name="email" label="Email address" type="email" />
            <FileField
              id="identification"
              label="Identification"
              hint="Passport or national ID as PDF, JPG or PNG"
              accept={ID_TYPES}
              value={v.identification}
              onChange={(f) => form.set("identification", f)}
              error={form.errors.identification}
            />
          </div>
        </Panel>
        <Panel title="2. Case information">
          <div className="form-grid">
            <TextField form={form} name="title" label="Case title" />
            <Select form={form} name="type" label="Case type" options={CASE_TYPES} />
            <div className="wide">
              <TextArea form={form} name="description" label="Case description" />
            </div>
            <TextField form={form} name="filingDate" label="Filing date" type="date" />
            <FileField
              id="evidence"
              label="Evidence upload"
              value={v.evidence}
              onChange={(f) => form.set("evidence", f)}
            />
          </div>
        </Panel>
        <Panel title="3. Choose an advocate">
          <div className="form-grid">
            <Select
              form={form}
              name="advocateId"
              label="Advocate"
              hint={v.type ? `Advocates who take ${v.type.toLowerCase()} cases` : "Choose a case type first"}
              options={advocates.map((a) => ({
                value: a.id,
                label: `${a.name}, ${a.experience} years`,
              }))}
            />
          </div>
          <div className="actions">
            <button className="button">Submit</button>
          </div>
        </Panel>
      </form>
    </>
  );
}
