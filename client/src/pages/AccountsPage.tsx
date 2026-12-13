import React, { useEffect, useState } from "react";
import { accountsApi } from "../api";
import { useAuth } from "../context/AuthContext";
import type { SessionUser } from "../types/auth";
import "./AccountsPage.css";

export default function AccountsPage() {
  const { user, refreshUser } = useAuth();
  const [accounts, setAccounts] = useState<SessionUser[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [editor, setEditor] = useState<SessionUser | "create" | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user?.mustChangePassword) return;
    accountsApi().then(setAccounts).catch(err => setError(err.message)).finally(() => setBusy(false));
  }, [user?.mustChangePassword]);

  function open(target: typeof editor) {
    setError("");
    setMessage("");
    setEditor(target);
  }

  async function save(path: string, method: "POST" | "PATCH", body: object, action: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const saved = await accountsApi(path, method, body);
      setAccounts(rows => [saved, ...rows.filter(row => row.id !== saved.id)]);
      setEditor(null);
      if (editor === "create") {
        setSearch("");
        setRoleFilter("");
      }
      setMessage(action + " for " + saved.email + ".");
      if (saved.id === user?.id) await refreshUser();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save account.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (editor === "create") {
      void save("", "POST", Object.fromEntries(data), "Account created");
    } else if (editor) {
      void save("/" + editor.id + "/reset-password", "POST",
        { initialPassword: data.get("initialPassword") }, "Password reset");
    }
  }

  const query = search.trim().toLowerCase();
  const matches = accounts.filter(row =>
    (!roleFilter || row.role === roleFilter) &&
    [row.email, row.name, row.role].some(value => value.toLowerCase().includes(query)));

  return (
    <section className="accounts">
      <div className="accounts-row">
        <h1>Accounts</h1>
        {!editor && <button className="tt-btn tt-btn-primary" disabled={busy}
          onClick={() => open("create")}>Create account</button>}
      </div>
      {editor && <form className="tt-card" onSubmit={submit}>
        <h2>{editor === "create" ? "New account" : "Reset password for " + editor.email}</h2>
        <p>The user must choose a different password at next sign-in.</p>
        {editor === "create" && <>
          <label>Name<input className="tt-input" name="name" required maxLength={100} /></label>
          <label>Email<input className="tt-input" type="email" name="email" required maxLength={254} /></label>
          <label>Role<select className="tt-select" name="role">
            <option>CUSTOMER</option><option>OPERATOR</option><option>ADMIN</option>
          </select></label>
        </>}
        <label>Temporary password<input className="tt-input" type="password" name="initialPassword"
          autoComplete="new-password" minLength={8} required aria-describedby="password-help" /></label>
        <small id="password-help">Use uppercase, lowercase and a number. Minimum 8 characters, maximum 72 bytes.</small>
        <div className="accounts-row">
          <button className="tt-btn tt-btn-primary" disabled={busy}>Save</button>
          <button className="tt-btn tt-btn-outline" type="button" disabled={busy} onClick={() => open(null)}>Cancel</button>
        </div>
      </form>}
      {error && <p role="alert" className="tt-error-message">{error}</p>}
      {message && <p role="status">{message}</p>}
      {!editor && <>
        <div className="accounts-row accounts-filters">
          <input className="tt-input" type="search" aria-label="Search accounts" placeholder="Search name, email or role"
            value={search} onChange={event => setSearch(event.target.value)} />
          <select className="tt-select" aria-label="Filter by role" value={roleFilter}
            onChange={event => setRoleFilter(event.target.value)}>
            <option value="">All roles</option>
            <option value="ADMIN">Admin</option>
            <option value="OPERATOR">Operator</option>
            <option value="CUSTOMER">Customer</option>
          </select>
        </div>
        {busy && <p role="status">Loading accounts…</p>}
        {!busy && !error && !matches.length && <p>No matching accounts.</p>}
        {matches.map(row => (
          <article key={row.id} className="tt-card accounts-row">
            <div>
              <strong>{row.name}{row.id === user?.id && " (you)"}</strong>
              <div>{row.email}</div>
              <small><span className="account-role" data-role={row.role}>{row.role}</span> · {row.isActive ? "Active" : "Disabled"}
                {row.mustChangePassword && " · Password change required"}</small>
            </div>
            <div className="accounts-row">
              <button className="tt-btn tt-btn-outline" disabled={busy}
                onClick={() => { open(row); window.scrollTo(0, 0); }}>Reset password</button>
              {row.id !== user?.id && <button disabled={busy}
                className={"tt-btn " + (row.isActive ? "tt-btn-danger" : "tt-btn-secondary")}
                onClick={() => {
                  if (row.isActive && !window.confirm("Disable access for " + row.email + "?")) return;
                  void save("/" + row.id, "PATCH", { isActive: !row.isActive },
                    row.isActive ? "Access disabled" : "Access restored");
                }}>{row.isActive ? "Disable" : "Enable"}</button>}
            </div>
          </article>
        ))}
      </>}
    </section>
  );
}
