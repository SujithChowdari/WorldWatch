"use client";

import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

function getVisitorId(): string {
  try {
    let id = localStorage.getItem("ww_visitor_id");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("ww_visitor_id", id);
    }
    return id;
  } catch {
    return "anonymous";
  }
}

export function VisitTracker() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    const visitorId = getVisitorId();
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname || "/", visitorId }),
      keepalive: true,
    }).catch(() => {
      /* ignore tracking failures */
    });
  }, [pathname]);

  return null;
}
