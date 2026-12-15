"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";

const ROLES = [
  ["Admin", "/admin/login"],
  ["Petitioner", "/petitioner/login"],
  ["Advocate", "/advocate/login"],
  ["Court Office", "/court/login"],
  ["Judge", "/judge/login"],
];

function LoginMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className="login-menu" ref={ref}>
      <button type="button" className="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        Login <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <ul>
          {ROLES.map(([label, href]) => (
            <li key={href}>
              <Link href={href}>{label}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function LandingPage() {
  const { reset, toast } = useStore();

  return (
    <>
      <header className="site-header">
        <div>
          <Link href="/" className="brand">
            <img src="/images/logo.svg" alt="" width={36} height={36} />
            JudiSys
          </Link>
          <nav aria-label="Main">
            <a href="#home">Home</a>
            <a href="#about">About Us</a>
            <a href="#contact">Contact Us</a>
          </nav>
          <LoginMenu />
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <h1>Every case, from filing to final order</h1>
            <p>
              Petitioners, advocates, court offices and judges work on the same case record, so
              everyone sees the same dates, evidence and status.
            </p>
            <div className="actions">
              <Link className="button" href="/petitioner/register">
                Register as a petitioner
              </Link>
            </div>
          </div>
          <img src="/images/courthouse.svg" alt="Front of a courthouse with columns and red doors" />
        </section>

        <section className="band split">
          <div>
            <h2>How JudiSys can help you?</h2>
            <dl className="role-list">
              <div>
                <dt>Petitioners</dt>
                <dd>
                  File a case, choose an advocate and follow each hearing date.{" "}
                  <Link href="/petitioner/login">Petitioner login</Link>
                </dd>
              </div>
              <div>
                <dt>Advocates</dt>
                <dd>
                  Accept case requests, add evidence and chat with your client.{" "}
                  <Link href="/advocate/login">Advocate login</Link>
                </dd>
              </div>
              <div>
                <dt>Court offices</dt>
                <dd>
                  Add judges and schedule accepted cases to a court room.{" "}
                  <Link href="/court/login">Court office login</Link>
                </dd>
              </div>
              <div>
                <dt>Judges</dt>
                <dd>
                  Read the evidence, set hearings and update the case status.{" "}
                  <Link href="/judge/login">Judge login</Link>
                </dd>
              </div>
            </dl>
          </div>
          <img src="/images/case-files.svg" alt="Tied case files beside a set of scales and a calendar" />
        </section>

        <section className="band split" id="about">
          <img src="/images/courtroom.svg" alt="Judge seated at the bench in a court room" />
          <div>
            <h2>About Us</h2>
            <p>
              JudiSys is a judicial case management system. It replaces paper files passed between
              offices with one record that each person can open from their own account.
            </p>
            <p>
              An admin approves every petitioner. Advocates decide which requests they take on. The
              court office assigns the judge, and the judge keeps the case moving until it is closed.
            </p>
          </div>
        </section>
      </main>

      <footer className="contact" id="contact">
        <div className="band">
          <h2>Contact Us</h2>
          <address>
            <span>
              JudiSys Support
              <br />
              Banerji Road, Kochi, Kerala 682018
            </span>
            <span>
              Email: <a href="mailto:support@judysis.example">support@judisys.example</a>
              <br />
              Phone: <a href="tel:+914840000100">+91 484 000 0100</a>
            </span>
          </address>
          <p className="reset">
            This is a test build. Data stays in this browser.{" "}
            <button
              type="button"
              className="link"
              onClick={() => {
                if (!window.confirm("Reset all data in this browser to the sample data?")) return;
                reset();
                toast("Sample data restored.");
              }}
            >
              Reset sample data
            </button>
          </p>
        </div>
      </footer>
    </>
  );
}
