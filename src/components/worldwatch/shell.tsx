import { Link, useRouterState } from "@tanstack/react-router";
import { Globe2, Library, Newspaper, Radio, ScrollText } from "lucide-react";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "Map", icon: Globe2 },
  { to: "/events", label: "Events", icon: Radio },
  { to: "/briefing/today", label: "Briefing", icon: Newspaper },
  { to: "/about", label: "About", icon: ScrollText },
  { to: "/sources", label: "Sources", icon: Library },
] as const;

function active(pathname: string, to: string): boolean {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function Shell({ children, tools }: { children: ReactNode; tools?: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <div className="app-frame bg-bg text-fg">
      <aside className={tools ? "rail" : "rail rail-nav-only"}>
        <div className="hidden shrink-0 border-b border-line px-4 py-4 lg:block">
          <Link to="/" className="block">
            <span className="font-display text-xl leading-tight tracking-tight text-fg">Watch The World</span>
          </Link>
          <p className="mt-1 text-sm text-muted">What’s happening, and who reported it.</p>
        </div>
        <nav className="hidden shrink-0 flex-col gap-1 px-3 py-3 lg:flex" aria-label="Primary">
          {NAV.map((item) => {
            const Icon = item.icon;
            const on = active(pathname, item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={
                  on
                    ? "flex min-h-11 items-center gap-3 rounded-xl bg-bg px-3 text-sm text-accent"
                    : "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-muted hover:text-fg"
                }
              >
                <Icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        {tools ? <div className="min-h-0 flex-1 overflow-y-auto pb-20 lg:pb-4">{tools}</div> : null}
      </aside>
      <div className="stage-col">
        <header className="flex h-14 shrink-0 items-center border-b border-line bg-bg/90 px-4 backdrop-blur-md lg:hidden">
          <Link to="/" className="font-display text-lg leading-tight tracking-tight">
            Watch The World
          </Link>
        </header>
        <div className={tools ? "stage-fill" : "min-h-0 flex-1 overflow-y-auto pb-20 lg:pb-0"}>{children}</div>
      </div>
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 backdrop-blur-md lg:hidden"
        aria-label="Primary"
      >
        <ul className="grid grid-cols-5">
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
