"use client";

import Link from "next/link";
import { PageHead, Panel } from "@/components/ui";
import { CASE_TYPES } from "@/lib/cases";
import { useStore } from "@/lib/store";

export default function AdminDashboard() {
  const { db } = useStore();
  const waiting = db.petitioners.filter((p) => p.status === "Pending").length;
  const counts: [string, number, string][] = [
    ["Advocates", db.advocates.length, "/admin/advocates"],
    ["Petitioners", db.petitioners.filter((p) => p.status === "Approved").length, "/admin/petitioners"],
    ["Cases", db.cases.filter((c) => c.status !== "Closed").length, "/admin/court-offices"],
    ["Judges", db.judges.length, "/admin/court-offices"],
  ];

  return (
    <>
      <PageHead title="Dashboard" />
      <dl className="counts">
        {counts.map(([label, value, href]) => (
          <div key={label}>
            <dt>
              <Link href={href}>{label}</Link>
            </dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <Panel title="Cases by type">
        <table>
          <thead>
            <tr>
              <th>Case type</th>
              <th>Cases filed</th>
            </tr>
          </thead>
          <tbody>
            {CASE_TYPES.map((type) => (
              <tr key={type}>
                <td>{type}</td>
                <td>{db.cases.filter((c) => c.type === type).length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      <Panel title="Waiting for you">
        <p>
          {waiting === 0
            ? "No petitioner requests are waiting."
            : `${waiting} petitioner ${waiting === 1 ? "request is" : "requests are"} waiting for approval.`}{" "}
          <Link href="/admin/requests">Open petitioner requests</Link>
        </p>
      </Panel>
    </>
  );
}
