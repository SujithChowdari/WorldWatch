import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, type FormEvent } from "react";
import { Shell } from "@/components/worldwatch/shell";

type Stats = {
  overall: { total: number; unique_visitors: number };
  daily: { day: string; views: number; unique: number }[];
  weekly: { week: string; views: number; unique: number }[];
  byUrl: { path: string; views: number; unique: number }[];
};

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { name: "robots", content: "noindex,nofollow" },
      { title: "Admin — Watch The World" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadStats() {
    const res = await fetch("/api/admin/stats");
    if (res.status === 401) {
      setAuthenticated(false);
      setStats(null);
      return;
    }
    if (!res.ok) {
      setError("Failed to load stats");
      setAuthenticated(true);
      return;
    }
    const data = await res.json();
    setStats(data);
    setAuthenticated(true);
    setError(null);
  }

  useEffect(() => {
    void loadStats();
  }, []);

  async function onLogin(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        setEmail("");
        setPassword("");
        await loadStats();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Login failed");
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  async function onLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setStats(null);
  }

  if (authenticated === null) {
    return (
      <Shell>
        <main className="mx-auto max-w-md px-4 py-16 text-center">
          <p className="text-muted">Loading…</p>
        </main>
      </Shell>
    );
  }

  if (!authenticated) {
    return (
      <Shell>
        <main className="mx-auto max-w-md px-4 py-16">
          <h1 className="text-3xl">Admin login</h1>
          <p className="mt-2 text-muted">Sign in to view site analytics.</p>
          <form onSubmit={onLogin} className="mt-8 space-y-4">
            <div>
              <label className="block text-sm text-muted mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-fg outline-none focus:border-accent"
                required
                autoComplete="username"
              />
            </div>
            <div>
              <label className="block text-sm text-muted mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-fg outline-none focus:border-accent"
                required
                autoComplete="current-password"
              />
            </div>
            {error && <p className="text-sm text-quake">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-accent px-4 py-2 font-medium text-accent-ink disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </main>
      </Shell>
    );
  }

  return (
    <Shell>
      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl">Site analytics</h1>
          <button
            onClick={onLogout}
            className="rounded-lg border border-line px-3 py-1.5 text-sm text-muted hover:text-fg"
          >
            Sign out
          </button>
        </div>

        {error && <p className="mt-4 text-quake">{error}</p>}

        {stats && (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-surface p-5">
                <p className="text-sm text-muted">Total page views</p>
                <p className="mt-1 text-4xl font-display">{stats.overall.total.toLocaleString()}</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface p-5">
                <p className="text-sm text-muted">Unique visitors</p>
                <p className="mt-1 text-4xl font-display">{stats.overall.unique_visitors.toLocaleString()}</p>
              </div>
            </div>

            <section className="mt-10">
              <h2 className="text-xl">Daily (last 90 days)</h2>
              <div className="mt-3 overflow-x-auto rounded-2xl border border-line bg-surface">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line text-muted">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3 text-right">Views</th>
                      <th className="px-4 py-3 text-right">Unique</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.daily.length === 0 && (
                      <tr>
                        <td colSpan={3} className="px-4 py-6 text-center text-muted">
                          No visits yet.
                        </td>
                      </tr>
                    )}
                    {stats.daily.map((row) => (
                      <tr key={row.day} className="border-b border-line/50 last:border-0">
                        <td className="px-4 py-2">{row.day}</td>
                        <td className="px-4 py-2 text-right">{row.views.toLocaleString()}</td>
                        <td className="px-4 py-2 text-right">{row.unique.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mt-10">
              <h2 className="text-xl">Weekly</h2>
              <div className="mt-3 overflow-x-auto rounded-2xl border border-line bg-surface">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line text-muted">
                    <tr>
                      <th className="px-4 py-3">Week starting</th>
                      <th className="px-4 py-3 text-right">Views</th>
                      <th className="px-4 py-3 text-right">Unique</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.weekly.length === 0 && (
                      <tr>
                        <td colSpan={3} className="px-4 py-6 text-center text-muted">
                          No visits yet.
                        </td>
                      </tr>
                    )}
                    {stats.weekly.map((row) => (
                      <tr key={row.week} className="border-b border-line/50 last:border-0">
                        <td className="px-4 py-2">{row.week}</td>
                        <td className="px-4 py-2 text-right">{row.views.toLocaleString()}</td>
                        <td className="px-4 py-2 text-right">{row.unique.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="mt-10">
              <h2 className="text-xl">By URL</h2>
              <div className="mt-3 overflow-x-auto rounded-2xl border border-line bg-surface">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line text-muted">
                    <tr>
                      <th className="px-4 py-3">Path</th>
                      <th className="px-4 py-3 text-right">Views</th>
                      <th className="px-4 py-3 text-right">Unique</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.byUrl.length === 0 && (
                      <tr>
                        <td colSpan={3} className="px-4 py-6 text-center text-muted">
                          No visits yet.
                        </td>
                      </tr>
                    )}
                    {stats.byUrl.map((row) => (
                      <tr key={row.path} className="border-b border-line/50 last:border-0">
                        <td className="px-4 py-2 font-mono text-xs">{row.path}</td>
                        <td className="px-4 py-2 text-right">{row.views.toLocaleString()}</td>
                        <td className="px-4 py-2 text-right">{row.unique.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </Shell>
  );
}
