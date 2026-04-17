import { Link, NavLink } from "react-router-dom";
import { useState } from "react";

export function AppShell({ appName, appTagline, navItems, breadcrumbs, children }) {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="logo" aria-hidden="true" />
          <div className="brand-copy">
            <strong>MyPlatform</strong>
            <span>{appName}</span>
          </div>
        </div>
        <p className="app-tagline">{appTagline}</p>
        <button type="button" className="btn secondary sidebar-toggle" onClick={() => setSidebarOpen((open) => !open)}>
          {isSidebarOpen ? "Hide menu" : "Show menu"}
        </button>
      </header>
      <div className="app-body">
        <aside className={`app-sidebar ${isSidebarOpen ? "is-open" : ""}`.trim()}>
          <nav className="sidebar-nav">
            {navItems.map((item) => {
              if (item.href) {
                return (
                  <a key={item.label} className="nav-item" href={item.href}>
                    {item.label}
                  </a>
                );
              }
              if (item.to) {
                return (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => `nav-item ${isActive ? "is-active" : ""}`.trim()}
                  >
                    {item.label}
                  </NavLink>
                );
              }
              return null;
            })}
          </nav>
        </aside>
        <main className="app-content">
          <Breadcrumbs items={breadcrumbs} />
          {children}
        </main>
      </div>
    </div>
  );
}

export function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;
  return (
    <div className="breadcrumbs">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="crumb">
          {item.to ? <Link to={item.to}>{item.label}</Link> : item.label}
          {index < items.length - 1 ? " / " : ""}
        </span>
      ))}
    </div>
  );
}

export function Button({ variant = "default", className = "", ...props }) {
  return <button className={`btn ${variant} ${className}`.trim()} {...props} />;
}

export function Input(props) {
  return <input className="input" {...props} />;
}

export function Card({ children, className = "" }) {
  return <section className={`card ${className}`.trim()}>{children}</section>;
}

export function DataTable({ columns, rows }) {
  return (
    <table className="table">
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.key}>{column.label}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={row.id || rowIndex}>
            {columns.map((column) => (
              <td key={`${row.id || rowIndex}-${column.key}`}>{row[column.key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function LoadingState({ label = "Loading..." }) {
  return <div className="state state-loading">{label}</div>;
}

export function ErrorState({ message, actionLabel, onAction }) {
  return (
    <div className="state state-error">
      <p>{message}</p>
      {actionLabel && onAction ? (
        <Button variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, body }) {
  return (
    <div className="state state-empty">
      <strong>{title}</strong>
      <div>{body}</div>
    </div>
  );
}
