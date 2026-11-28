import { Link, useRouterState } from "@tanstack/react-router";
import { Globe2, Newspaper, Radio, ScrollText } from "lucide-react";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "Map", icon: Globe2 },
  { to: "/events", label: "Events", icon: Radio },
  { to: "/briefing/today", label: "Briefing", icon: Newspaper },
  { to: "/about", label: "About", icon: ScrollText },
] as const;

function active(pathname: string, to: string): boolean {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className="min-h-dvh bg-bg text-fg">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
          <Link to="/" className="flex items-baseline gap-2">
            <span className="font-display text-xl tracking-tight text-fg">WorldWatch</span>
          </Link>
          <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Primary">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={
                  active(pathname, item.to)
                    ? "rounded-full bg-surface-2 px-3 py-2 text-sm text-fg"
                    : "rounded-full px-3 py-2 text-sm text-muted hover:text-fg"
                }
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/category/$category"
              params={{ category: "earthquakes" }}
              className="rounded-full px-3 py-2 text-sm text-muted hover:text-fg"
            >
              Categories
            </Link>
          </nav>
        </div>
      </header>
      {children}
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
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line px-4 py-8 text-sm text-muted">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
