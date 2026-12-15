"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Icon } from "@/components/icon";
import { DataTable, Details, Empty, FileLink, PageHead, Panel, Photo, Status } from "@/components/ui";
import type { Column } from "@/components/ui";
import { advocateCaseCount, nameOf, nextId } from "@/lib/cases";
import { formatDate, formatStamp, timestamp } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Advocate, CourtCase } from "@/lib/types";

export function PetitionerDetails({ c }: { c: CourtCase }) {
  return (
    <Details
      items={[
        ["Petitioner name", c.name],
        ["DOB", formatDate(c.dob)],
        ["Gender", c.gender],
        ["Address", c.address],
        ["Phone number", c.phone],
        ["Email address", c.email],
        ["Identification", <FileLink key="id" file={c.identification} />],
      ]}
    />
  );
}

export function CaseInformation({ c }: { c: CourtCase }) {
  const { db } = useStore();
  return (
    <Details
      items={[
        ["Case id", c.id],
        ["Case title", c.title],
        ["Case type", c.type],
        ["Filing date", formatDate(c.filingDate)],
        ["Advocate name", nameOf(db.advocates, c.advocateId)],
        ["Judge assigned", nameOf(db.judges, c.judgeId)],
        ["Case status", <Status key="status" value={c.status} />],
        ["Case description", c.description],
      ]}
    />
  );
}

export function EvidenceList({ c }: { c: CourtCase }) {
  if (c.evidence.length === 0) return <Empty>No evidence uploaded yet.</Empty>;
  return (
    <ul className="plain-list">
      {c.evidence.map((e) => (
        <li key={e.id}>
          <div>
            {e.title}
            <small>
              {e.type}, {e.category.toLowerCase()}, submitted {formatDate(e.submittedOn)}
            </small>
          </div>
          <FileLink file={e.file} />
        </li>
      ))}
    </ul>
  );
}

const PROGRESS = ["Filed", "Advocate accepts", "Judge assigned", "In progress", "Closed"];

export function CaseProgress({ c }: { c: CourtCase }) {
  const done = [
    true,
    c.request === "Accepted",
    Boolean(c.judgeId),
    c.status !== "Open",
    c.status === "Closed",
  ];
  const current = done.indexOf(false);
  return (
    <ol className="progress" aria-label="Case progress">
      {PROGRESS.map((step, i) => (
        <li
          key={step}
          className={done[i] ? "done" : undefined}
          aria-current={i === current ? "step" : undefined}
        >
          <span>{done[i] ? <Icon name="check" size={16} /> : i + 1}</span>
          {i === 1 && c.request === "Rejected" ? "Advocate declined" : step}
        </li>
      ))}
    </ol>
  );
}

export function AdvocateTable({ action }: { action: (advocate: Advocate) => ReactNode }) {
  const { db } = useStore();
  const columns: Column<Advocate>[] = [
    { label: "Full name", sort: (a) => a.name, cell: (a) => a.name },
    { label: "Type of advocate", sort: (a) => a.practice, cell: (a) => a.practice },
    {
      label: "Years of experience",
      sort: (a) => String(a.experience),
      cell: (a) => a.experience,
    },
    {
      label: "Number of cases",
      sort: (a) => advocateCaseCount(db, a.id),
      cell: (a) => advocateCaseCount(db, a.id),
    },
  ];
  return (
    <DataTable
      rows={db.advocates}
      columns={columns}
      search={(a) => `${a.name} ${a.practice} ${a.email}`}
      searchLabel="Search advocates"
      card={(a) => (
        <>
          <header>
            <Photo src={a.photo} name={a.name} />
            <div>
              <h2>{a.name}</h2>
              <p>{a.practice} advocate</p>
            </div>
            {action(a)}
          </header>
          <Details
            items={[
              ["Years of experience", String(a.experience)],
              ["Number of cases", String(advocateCaseCount(db, a.id))],
              ["Phone number", a.phone],
              ["Email id", a.email],
              ["Date of birth", formatDate(a.dob)],
              ["Bar council registration number", a.barNumber],
              ["Advocate license details", a.license],
            ]}
          />
        </>
      )}
    />
  );
}

export function NotificationsPage() {
  const { db, session, update } = useStore();
  const me = `${session!.role}:${session!.id}`;
  const mine = db.notifications.filter((n) => n.to === me).sort((a, b) => b.at.localeCompare(a.at));
  const unread = mine.filter((n) => !n.read).length;

  const markRead = (id?: string) =>
    update((draft) => {
      for (const n of draft.notifications) if (n.to === me && (!id || n.id === id)) n.read = true;
    });

  return (
    <>
      <PageHead title="Notifications">
        {unread > 0 && (
          <button className="button quiet" onClick={() => markRead()}>
            Mark all as read
          </button>
        )}
      </PageHead>
      <Panel>
        {mine.length === 0 ? (
          <Empty>You have no notifications.</Empty>
        ) : (
          <ul className="plain-list">
            {mine.map((n) => (
              <li key={n.id}>
                <div className={n.read ? undefined : "unread"}>
                  {n.text}
                  <small>{formatStamp(n.at)}</small>
                </div>
                {!n.read && (
                  <button className="button quiet small" onClick={() => markRead(n.id)}>
                    Mark as read
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

type ChatRole = "petitioner" | "advocate";

const isMine = (c: CourtCase, role: ChatRole, id: string) =>
  role === "petitioner" ? c.petitionerId === id : c.advocateId === id;

export function ChatListPage({ role }: { role: ChatRole }) {
  const { db, session } = useStore();
  const cases = db.cases.filter(
    (c) => isMine(c, role, session!.id) && c.advocateId && c.request !== "Rejected",
  );
  const other = (c: CourtCase) => (role === "petitioner" ? nameOf(db.advocates, c.advocateId) : c.name);

  return (
    <>
      <PageHead title={role === "petitioner" ? "Chat with advocate" : "Chat with petitioner"} />
      <Panel>
        {cases.length === 0 ? (
          <Empty>Chat opens after an advocate accepts a case request.</Empty>
        ) : (
          <ul className="plain-list">
            {cases.map((c) => (
              <li key={c.id}>
                <div>
                  {other(c)}
                  <small>{c.title}</small>
                </div>
                {c.request === "Accepted" ? (
                  <Link className="button small" href={`/${role}/chat/${c.id}`}>
                    Open chat
                  </Link>
                ) : (
                  <small>Available after the request is accepted</small>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

export function ChatThreadPage({ role, caseId }: { role: ChatRole; caseId: string }) {
  const { db, session, update } = useStore();
  const [text, setText] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const c = db.cases.find((item) => item.id === caseId && isMine(item, role, session!.id));
  const thread = db.messages.filter((m) => m.caseId === caseId);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [thread.length]);

  if (!c) return <Empty>This chat could not be found.</Empty>;

  function send() {
    if (text === "") return;
    const saved = update((draft) => {
      draft.messages.push({
        id: nextId(draft.messages, "M"),
        caseId,
        from: role,
        text,
        at: timestamp(),
      });
    });
    if (saved) setText("");
  }

  return (
    <>
      <PageHead title={role === "petitioner" ? nameOf(db.advocates, c.advocateId) : c.name}>
        <Link href={`/${role}/chat`}>All chats</Link>
      </PageHead>
      <Panel title={c.title}>
        <ul className="chat" ref={list} aria-live="polite">
          {thread.length === 0 && <Empty>No messages yet.</Empty>}
          {thread.map((m) => (
            <li key={m.id} className={m.from === role ? "mine" : undefined}>
              {m.text}
              <small>{formatStamp(m.at)}</small>
            </li>
          ))}
        </ul>
        <form
          className="chat-form"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <input aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} />
          <button className="button">Send</button>
        </form>
      </Panel>
    </>
  );
}
