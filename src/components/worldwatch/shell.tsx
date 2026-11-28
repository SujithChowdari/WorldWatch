import { Link, useRouterState } from "@tanstack/react-router";
import { Coffee, Globe2, Library, List, Newspaper, ScrollText } from "lucide-react";
import type { ReactNode } from "react";

const NAV = [
  { to: "/events", label: "Events", icon: List },
  { to: "/briefing/today", label: "Briefing", icon: Newspaper },
  { to: "/about", label: "About", icon: ScrollText },
  { to: "/sources", label: "Sources", icon: Library },
] as const;

function active(pathname: string, to: string): boolean {
  if (to === "/events") {
    return (
      pathname === "/" ||
      pathname.startsWith("/events") ||
      pathname.startsWith("/world") ||
      pathname.startsWith("/category")
    );
  }
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function Shell({ children, events }: { children: ReactNode; events?: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className={events ? "app-frame with-events bg-bg text-fg" : "app-frame bg-bg text-fg"}>
      <aside className="nav-rail" aria-label="Primary">
        <Link
          to="/events"
          search={{ q: "" }}
          aria-label="Watch The World"
          className="mb-2 flex size-11 items-center justify-center rounded-2xl bg-surface text-accent"
        >
          <Globe2 className="size-5" aria-hidden="true" />
        </Link>
        <nav className="flex flex-col items-center gap-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            const on = active(pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                search={item.to === "/events" ? { q: "" } : undefined}
                aria-label={item.label}
                className={on ? "nav-link is-active" : "nav-link"}
              >
                <Icon className="size-5" aria-hidden="true" />
                <span className="nav-tip">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
      {events ? <aside className="events-panel">{events}</aside> : null}
      <div className="stage-col">
        <header className="flex h-14 shrink-0 items-center border-b border-line bg-bg/90 px-4 backdrop-blur-md lg:hidden">
          <Link to="/" className="font-display text-lg leading-tight tracking-tight">
            Watch The World
          </Link>
        </header>
        <div className={events ? "stage-fill" : "min-h-0 flex-1 overflow-y-auto pb-20 lg:pb-0"}>{children}</div>
      </div>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 backdrop-blur-md lg:hidden"
        aria-label="Primary"
      >
        <ul className="grid grid-cols-4">
          {NAV.map((item) => {
            const Icon = item.icon;
            const on = active(pathname, item.to);
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  search={item.to === "/events" ? { q: "" } : undefined}
                  className={
                    on
                      ? "flex min-h-14 flex-col items-center justify-center gap-1 text-accent"
                      : "flex min-h-14 flex-col items-center justify-center gap-1 text-muted"
                  }
                >
                  <Icon className="size-5" aria-hidden="true" />
                  <span className="text-xs">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <a
        href="https://buymeacoffee.com/sujithchowdari"
        target="_blank"
        rel="noreferrer"
        className="coffee-fab"
        aria-label="Donate a coffee so this can be maintained for free for all"
      >
        <Coffee className="size-6" aria-hidden="true" />
        <span className="coffee-tip">Donate a coffee so this can be maintained for free for all</span>
      </a>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line px-4 py-8 text-sm text-muted">
      <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p>Public events, named sources, no account required.</p>
        <div className="flex gap-4">
          <Link to="/sources" className="hover:text-fg">
            Sources
          </Link>
          <Link to="/privacy" className="hover:text-fg">
            Privacy
          </Link>
          <Link to="/terms" className="hover:text-fg">
            Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}