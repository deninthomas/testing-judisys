const pad = (n: number) => String(n).padStart(2, "0");

const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function addDays(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

export const today = () => addDays(0);

export function timestamp() {
  const d = new Date();
  return `${isoDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/** 2026-04-18 becomes 18/04/2026 */
export function formatDate(iso: string) {
  if (!iso) return "Not given";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

/** 14:15 becomes 2:15 PM */
export function formatTime(time: string) {
  if (!time) return "Not set";
  const [h, m] = time.split(":").map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h >= 12 ? "PM" : "AM"}`;
}

export const formatStamp = (stamp: string) => `${formatDate(stamp)}, ${formatTime(stamp.slice(11, 16))}`;

export const formatSize = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : `${Math.round(bytes / 1024)} KB`;

export function ageOn(dob: string, on = today()) {
  const years = Number(on.slice(0, 4)) - Number(dob.slice(0, 4));
  return on.slice(5) < dob.slice(5) ? years - 1 : years;
}
