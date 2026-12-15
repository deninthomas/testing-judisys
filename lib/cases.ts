import { timestamp } from "@/lib/format";
import type { CaseType, CourtCase, Database, Hearing } from "@/lib/types";

export const CASE_TYPES: CaseType[] = ["Civil", "Criminal", "Family"];
export const EVIDENCE_TYPES = ["Document", "Photo", "Video", "Audio", "Physical", "Testimony"];
export const EVIDENCE_CATEGORIES = ["Primary evidence", "Secondary evidence", "Digital evidence"];
export const JUDGE_TYPES = ["District", "High court", "Magistrate"];
export const GENDERS = ["Female", "Male", "Other"];

/** Next id after the highest number in use, keeping the list's own prefix. */
export function nextId(list: { id: string }[], prefix = "") {
  const numbers = list.map((item) => Number(item.id.replace(/\D/g, "")));
  return `${prefix}${Math.max(0, ...numbers) + 1}`;
}

/** Adds a notification. The key stops the same event from being announced twice. */
export function notify(db: Database, to: string, key: string, text: string) {
  if (db.notifications.some((n) => n.to === to && n.key === key)) return;
  db.notifications.push({
    id: nextId(db.notifications, "N"),
    to,
    key,
    text,
    at: timestamp(),
    read: false,
  });
}

export function addHearing(db: Database, c: CourtCase, hearing: Omit<Hearing, "id">) {
  const id = nextId(db.cases.flatMap((item) => item.hearings), "H");
  c.hearings.push({ id, ...hearing });
  return id;
}

export const nameOf = (list: { id: string; name: string }[], id: string) =>
  list.find((item) => item.id === id)?.name ?? "Not assigned";

export const byDate = (a: Hearing, b: Hearing) =>
  `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`);

export const nextHearing = (c: CourtCase, from: string) =>
  [...c.hearings].sort(byDate).find((h) => h.date >= from);

export const advocateCaseCount = (db: Database, advocateId: string) =>
  db.cases.filter((c) => c.advocateId === advocateId).length;
