"use client";

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { StoredFile } from "@/lib/types";

export function PageHead({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      <h1>{title}</h1>
      {children}
    </header>
  );
}

export function Panel({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="panel">
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}

export function Details({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="details">
      {items.map(([label, value]) => (
        <div key={label} className={label === "Case description" ? "wide" : undefined}>
          <dt>{label}</dt>
          <dd>{value || "Not given"}</dd>
        </div>
      ))}
    </dl>
  );
}

const TONES: Record<string, string> = {
  Pending: "wait",
  Open: "wait",
  "In progress": "go",
  Accepted: "go",
  Approved: "go",
  Active: "go",
  Rejected: "stop",
  Inactive: "stop",
  Closed: "done",
};

export const Status = ({ value }: { value: string }) => (
  <span className={`status status-${TONES[value]}`}>{value}</span>
);

export const Empty = ({ children }: { children: ReactNode }) => <p className="empty">{children}</p>;

export const Photo = ({ src, name, large }: { src: string; name: string; large?: boolean }) => (
  <img
    className={large ? "photo photo-large" : "photo"}
    src={src || "/images/person-blank.svg"}
    alt={`Photo of ${name}`}
  />
);

export function FileLink({ file }: { file: StoredFile | null }) {
  if (!file) return <>No file</>;
  return (
    <a href={file.data} download={file.name}>
      {file.name}
    </a>
  );
}

export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <header>
        <h2>{title}</h2>
        <button type="button" className="button quiet" onClick={onClose}>
          Close
        </button>
      </header>
      {children}
    </dialog>
  );
}

export interface Column<T> {
  label: string;
  cell: (row: T) => ReactNode;
  sort?: (row: T) => string | number;
}

const PAGE_SIZE = 5;

export function DataTable<T extends { id: string }>({
  rows,
  columns,
  search,
  searchLabel = "Search",
  empty = "Nothing to show yet.",
  card,
}: {
  rows: T[];
  columns: Column<T>[];
  search?: (row: T) => string;
  searchLabel?: string;
  empty?: string;
  card?: (row: T) => ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [order, setOrder] = useState<{ index: number; down: boolean } | null>(null);

  const term = query.trim().toLowerCase();
  const found = term && search ? rows.filter((r) => search(r).toLowerCase().includes(term)) : rows;

  const sortBy = order && columns[order.index].sort;
  const sorted = sortBy
    ? [...found].sort((a, b) => {
        const x = sortBy(a);
        const y = sortBy(b);
        const result = x < y ? -1 : x > y ? 1 : 0;
        return order.down ? -result : result;
      })
    : found;

  const pages = Math.ceil(sorted.length / PAGE_SIZE);
  const visible = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="data-table">
      {search && rows.length > 0 && (
        <label className="search">
          <span>{searchLabel}</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      )}
      {card && (
        <div className="sort-tools">
          <label>
            Sort by
            <select
              value={order?.index ?? ""}
              onChange={(e) =>
                setOrder(e.target.value === "" ? null : { index: Number(e.target.value), down: false })
              }
            >
              <option value="">Date added</option>
              {columns.map((c, index) =>
                c.sort ? (
                  <option key={c.label} value={index}>
                    {c.label}
                  </option>
                ) : null,
              )}
            </select>
          </label>
          {order && (
            <button
              type="button"
              className="button quiet small"
              onClick={() => setOrder({ ...order, down: !order.down })}
            >
              {order.down ? "High to low" : "Low to high"}
            </button>
          )}
        </div>
      )}
      {visible.length === 0 ? (
        <Empty>{rows.length === 0 ? empty : "No matching records."}</Empty>
      ) : card ? (
        <ul className="cards">
          {visible.map((row) => (
            <li key={row.id} className="card">
              {card(row)}
            </li>
          ))}
        </ul>
      ) : (
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Records">
          <table>
            <thead>
              <tr>
                {columns.map((c, index) => (
                  <th
                    key={c.label}
                    aria-sort={
                      order?.index === index ? (order.down ? "descending" : "ascending") : undefined
                    }
                  >
                    {c.sort ? (
                      <button
                        type="button"
                        onClick={() =>
                          setOrder({ index, down: order?.index === index ? !order.down : false })
                        }
                      >
                        {c.label}
                        <span aria-hidden="true">
                          {order?.index === index ? (order.down ? " ↓" : " ↑") : " ↕"}
                        </span>
                      </button>
                    ) : (
                      c.label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => (
                    <td key={c.label} data-label={c.label}>
                      <div>{c.cell(row)}</div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav className="pager" aria-label="Pages">
          <button className="button quiet" disabled={page === 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button className="button quiet" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </nav>
      )}
    </div>
  );
}
