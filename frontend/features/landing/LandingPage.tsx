"use client";

import { ArrowRight } from "lucide-react";

import styles from "./landing.module.css";

export type DemoRole = "employee" | "manager" | "admin";

type LandingPageProps = {
  busy: boolean;
  error: string;
  onTryDemo: (role: DemoRole) => void;
};

const days = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;

// Hours from the bundled demo dataset (frontend/data/demo.json), week of 8 June 2026.
// null = no entry that day. Anything above 8 hours counts as overtime.
const week: Array<{ name: string; department: string; hours: Array<number | null> }> = [
  { name: "Aarav Sharma", department: "Engineering", hours: [7.5, null, 8.25, 7.75, null] },
  { name: "Kabir Khan", department: "Sales", hours: [null, 8.5, null, 8, null] },
  { name: "Meera Iyer", department: "Engineering", hours: [7, null, 7.5, 6.5, null] },
  { name: "Sana Sheikh", department: "Finance", hours: [null, null, 7.25, 7.75, null] }
];

const OVERTIME_AFTER = 8;

const figures = [
  { value: "173.5", label: "Hours logged" },
  { value: "75%", label: "Attendance" },
  { value: "12", label: "People, 5 departments" },
  { value: "7", label: "Projects tracked" }
];

const records = [
  {
    title: "Timesheets",
    text: "Hours against a project and task type, with a productivity score and overtime. Edit inline and filter by person, team or date."
  },
  {
    title: "Attendance",
    text: "Check-in and check-out, leave, absences and late minutes in one ledger. Staff mark today with one click."
  },
  {
    title: "Audit log",
    text: "Every create, update and delete is stored with who made it and when."
  }
];

const roles: Array<{ role: DemoRole; title: string; scope: string }> = [
  { role: "admin", title: "Admin", scope: "Everyone: employees, projects, users, reports and the audit log." },
  { role: "manager", title: "Manager", scope: "Direct reports only: their timesheets, attendance and dashboard." },
  { role: "employee", title: "Employee", scope: "Their own work logs and attendance." }
];

function formatHours(value: number | null) {
  return value === null ? "–" : value.toFixed(2);
}

function Timesheet() {
  const dayTotals = days.map((_, index) => week.reduce((sum, row) => sum + (row.hours[index] ?? 0), 0));
  const grandTotal = dayTotals.reduce((sum, value) => sum + value, 0);

  return (
    <figure className={styles.sheet}>
      <div className={styles.sheetHead} aria-hidden="true">
        <span>Timesheet</span>
        <span>Week of 8 June 2026</span>
      </div>
      <table>
        <caption className="sr-only">Timesheet, week of 8 June 2026</caption>
        <thead>
          <tr>
            <th scope="col">Employee</th>
            {days.map((day) => (
              <th key={day} scope="col" className={styles.num}>
                {day}
              </th>
            ))}
            <th scope="col" className={styles.num}>
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {week.map((row) => {
            const total = row.hours.reduce<number>((sum, value) => sum + (value ?? 0), 0);
            return (
              <tr key={row.name}>
                <th scope="row">
                  {row.name}
                  <small>{row.department}</small>
                </th>
                {row.hours.map((value, index) => (
                  <td
                    key={days[index]}
                    className={`${styles.num} ${value !== null && value > OVERTIME_AFTER ? styles.over : ""}`}
                  >
                    {formatHours(value)}
                  </td>
                ))}
                <td className={`${styles.num} ${styles.total}`}>{total.toFixed(2)}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            {dayTotals.map((value, index) => (
              <td key={days[index]} className={styles.num}>
                {value ? value.toFixed(2) : "–"}
              </td>
            ))}
            <td className={`${styles.num} ${styles.total}`}>{grandTotal.toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
      <figcaption>
        <span className={styles.overKey} aria-hidden="true" />
        Over {OVERTIME_AFTER} hours a day is counted as overtime.
      </figcaption>
    </figure>
  );
}

export function LandingPage({ busy, error, onTryDemo }: LandingPageProps) {
  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>

      <header className={styles.nav}>
        <a href="#top" className={styles.brand} aria-label="WorkPulse home">
          <span className={styles.mark} aria-hidden="true" />
          WorkPulse
        </a>
        <nav aria-label="Sections" className={styles.navLinks}>
          <a href="#records">What it records</a>
          <a href="#roles">Roles</a>
        </nav>
        <a href="#sign-in" className={styles.navSignIn}>
          Sign in
        </a>
      </header>

      <main id="main">
        <section id="top" className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.heroCopy}>
            <h1 id="hero-title">Timesheets, attendance and project hours for the whole company.</h1>
            <p className={styles.lede}>
              Staff log their hours and check in. Managers see their team. Admins see everyone, and every change is
              recorded.
            </p>
            <div className={styles.actions}>
              <button type="button" className={styles.primary} disabled={busy} onClick={() => onTryDemo("admin")}>
                Open the demo
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <a href="#sign-in" className={styles.textLink}>
                Sign in
              </a>
            </div>
            <p className={styles.note}>The demo runs in your browser on sample data.</p>
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
          </div>
          <Timesheet />
          <dl className={styles.figures}>
            {figures.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="records" className={styles.section} aria-labelledby="records-title">
          <h2 id="records-title">What it records</h2>
          <ol className={styles.records}>
            {records.map((item, index) => (
              <li key={item.title}>
                <span className={styles.index}>{String(index + 1).padStart(2, "0")}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="roles" className={styles.section} aria-labelledby="roles-title">
          <h2 id="roles-title">Three roles, one dataset</h2>
          <div className={styles.roles}>
            {roles.map(({ role, title, scope }) => (
              <div key={role} className={styles.roleRow}>
                <h3>{title}</h3>
                <p>{scope}</p>
                <button type="button" className={styles.roleButton} disabled={busy} onClick={() => onTryDemo(role)}>
                  Open {title.toLowerCase()} demo
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <span>WorkPulse</span>
        <span>Django REST API, Next.js, PostgreSQL</span>
      </footer>
    </div>
  );
}
