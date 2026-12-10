"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

import type { Dashboard } from "@/types/api";

// Ink first, signal red second, then greys: the charts follow the Swiss palette.
const palette = ["var(--ink)", "var(--primary)", "#8a867c", "#b9b4a8", "#5d5a54", "#d8d4ca"];

type DashboardViewProps = {
  dashboard: Dashboard;
  role?: "admin" | "manager" | "employee";
};

const tooltipStyle = { background: "var(--surface)", border: "1px solid var(--rule)", borderRadius: 0, color: "var(--ink)", fontSize: 12 };

function tupleData(rows: [string, number][]) {
  return rows.map(([name, value]) => ({ name, value }));
}

function Kpi({ label, value, accent }: { label: string; value: string | number; accent?: string }) {
  return (
    <article className="kpi-card">
      <span>{label}</span>
      <strong style={{ color: accent }}>{value}</strong>
    </article>
  );
}

export function DashboardView({ dashboard, role = "admin" }: DashboardViewProps) {
  const summary = dashboard.summary;
  const title = role === "employee" ? "My week" : role === "manager" ? "Team overview" : "Company overview";
  const detail =
    role === "employee"
      ? "Your logged hours, attendance and project time."
      : role === "manager"
      ? "Hours, attendance and overtime for your direct reports."
      : "Hours, attendance, overtime and project effort across every department.";
  // The busiest department is the only red bar.
  const departmentHours = dashboard.hours_by_department.map(([, hours]) => hours);
  const busiest = departmentHours.indexOf(Math.max(...departmentHours));
  const healthScore = Math.round((summary.avg_productivity + summary.attendance_rate) / 2);

  return (
    <section className="dashboard-grid">
      <article className="dashboard-hero">
        <div>
          <span className="eyebrow">{role} dashboard</span>
          <h2>{title}</h2>
          <p>{detail}</p>
        </div>
        <div className="health-card">
          <span>Work health</span>
          <strong>{healthScore}%</strong>
          <div className="health-bar" aria-hidden="true">
            <span style={{ width: `${Math.min(100, Math.max(0, healthScore))}%` }} />
          </div>
        </div>
      </article>

      <div className="kpi-grid">
        <Kpi label="Hours" value={summary.total_hours} />
        <Kpi label="Productivity" value={`${summary.avg_productivity}%`} />
        <Kpi label="Attendance" value={`${summary.attendance_rate}%`} />
        <Kpi label="Overtime" value={summary.overtime_hours} accent={summary.overtime_hours > 0 ? "var(--red)" : undefined} />
      </div>

      <div className="metric-strip">
        {role === "admin" && <span><strong>{summary.total_employees}</strong> employees</span>}
        {role === "admin" && <span><strong>{summary.active_employees}</strong> active</span>}
        <span><strong>{summary.work_logs}</strong> work logs</span>
        <span><strong>{summary.absence_count}</strong> absences</span>
        <span><strong>{summary.late_minutes}</strong> late minutes</span>
      </div>

      <article className="panel chart-panel wide">
        <header>
          <h2>Hours Trend</h2>
        </header>
        <ResponsiveContainer width="100%" height={310}>
          <LineChart data={tupleData(dashboard.hours_trend)}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="name" tick={{ fill: "var(--muted)", fontSize: 12 }} minTickGap={24} />
            <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--surface-2)" }} />
            <Line type="linear" dataKey="value" stroke="var(--ink)" strokeWidth={2} dot={{ r: 2.5, fill: "var(--ink)", strokeWidth: 0 }} />
          </LineChart>
        </ResponsiveContainer>
      </article>

      <article className="panel chart-panel">
        <header>
          <h2>Hours by Department</h2>
        </header>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={tupleData(dashboard.hours_by_department)}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="name" tick={{ fill: "var(--muted)", fontSize: 12 }} />
            <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--surface-2)" }} />
            <Bar dataKey="value" radius={0}>
              {dashboard.hours_by_department.map((_, index) => (
                <Cell key={index} fill={index === busiest ? "var(--primary)" : "var(--ink)"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </article>

      <article className="panel chart-panel">
        <header>
          <h2>Attendance Mix</h2>
        </header>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie data={tupleData(dashboard.attendance_breakdown)} dataKey="value" nameKey="name" innerRadius={70} outerRadius={104} paddingAngle={0} stroke="var(--bg)" strokeWidth={2}>
              {dashboard.attendance_breakdown.map((_, index) => (
                <Cell key={index} fill={palette[index % palette.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--surface-2)" }} />
          </PieChart>
        </ResponsiveContainer>
      </article>

      <article className="panel table-panel wide">
        <header>
          <h2>Employee Performance</h2>
        </header>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Role</th>
                <th>Hours</th>
                <th>Productivity</th>
                <th>Overtime</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.employee_performance.slice(0, 12).map((row) => (
                <tr key={row.employee_id}>
                  <td>{row.name}</td>
                  <td>{row.department}</td>
                  <td>{row.role}</td>
                  <td>{row.total_hours}</td>
                  <td>{row.avg_productivity}%</td>
                  <td>{row.overtime_hours}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </section>
  );
}
