import {gamePath} from "./gamePath";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { countries } from "../lib/game/engine";
export default function Auth({
  onReady,
  onPreview,
}: {
  onReady: (room: string) => void;
  onPreview: () => void;
}) {
  const [mode, setMode] = useState("login"),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <main className="access-shell">
      <section className="access-story">
        <img src={gamePath("/elan-horse-logo-512.png")} alt="Élan Summit horse logo" />
        <p className="eyebrow">ÉLAN SUMMIT / CRISIS COMMAND</p>
        <h1>
          Power is temporary.
          <br />
          <em>Consequences aren’t.</em>
        </h1>
        <p>
          Take your seat at the table. Lead a nation through an interconnected
          world of diplomacy, pressure and possibility.
        </p>
        <div className="access-stamp">
          REAL WORLD BASELINES <span>HUMAN DECISIONS</span>
        </div>
      </section>
      <section className="access-form">
        <p className="eyebrow">THE CABINET AWAITS</p>
        <h2>Enter the command room.</h2>
        <div className="filter-tabs">
          {[
            ["login", "Return"],
            ["claim", "Join a cabinet"],
            ["create", "Organiser"],
          ].map(([id, label]) => (
            <button
              key={id}
              className={mode === id ? "active" : ""}
              onClick={() => {
                setMode(id);
                setError("");
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const fields = Object.fromEntries(new FormData(e.currentTarget));
            try {
              const r = await fetch(gamePath("/api/auth"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...fields, mode }),
              });
              const d: any = await r.json();
              if (!r.ok) throw Error(d.error);
              onReady(d.room);
            } catch (e: any) {
              setError(e.message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {mode !== "create" && (
            <label>
              Event room code
              <input
                name="room"
                defaultValue={
                  new URLSearchParams(location.search).get("room") || ""
                }
                maxLength={8}
                required
              />
            </label>
          )}
          {mode === "create" && (
            <label>
              Organiser key
              <input
                type="password"
                name="organiserKey"
                required
                autoComplete="off"
              />
            </label>
          )}
          <label>
            Your cabinet
            <select name="country">
              {countries.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            {mode === "login" ? "Cabinet password" : "Create cabinet password"}
            <input
              type="password"
              name="password"
              minLength={12}
              maxLength={200}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              required
            />
          </label>
          <p className="footnote">
            {mode === "login"
              ? "Signing in transfers control to this device and ends the previous session."
              : "Use at least 12 characters. Keep the cabinet password within your team. Allocation closes at the first tick."}
          </p>
          {error && (
            <p className="error-text" role="alert">
              {error}
            </p>
          )}
          <button className="primary full" disabled={busy}>
            {busy
              ? "Opening your cabinet…"
              : mode === "create"
                ? "Create event room"
                : mode === "claim"
                  ? "Claim cabinet"
                  : "Enter command room"}
          </button>
        </form>
        <button className="preview-link" onClick={onPreview}>
          Explore the interface <ArrowUpRight size={15} />
        </button>
        <p className="access-footer">YOUR COUNTRY. YOUR CABINET. YOUR CALL.</p>
      </section>
    </main>
  );
}
