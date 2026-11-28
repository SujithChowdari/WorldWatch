import { useState } from "react";
import { explainWorldEvent } from "@/lib/worldwatch/events.functions";
import type { Explanation } from "@/lib/worldwatch/types";

export function ExplainButton({ eventId }: { eventId: string }) {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [explanation, setExplanation] = useState<Explanation | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setState("loading");
    setError(null);
    try {
      const result = await explainWorldEvent({ data: { id: eventId } });
      if (!result.ok) {
        setError(result.error);
        setState("error");
        return;
      }
      setExplanation(result.explanation);
      setState("done");
    } catch {
      setError("The explanation could not be requested.");
      setState("error");
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={() => void run()}
        disabled={state === "loading"}
        className="min-h-11 rounded-full border border-line px-4 text-sm text-fg disabled:opacity-60"
      >
        {state === "loading" ? "Reading the record…" : "Explain this event"}
      </button>
      {error ? <p className="mt-2 text-sm text-muted">{error}</p> : null}
      {explanation ? (
        <div className="mt-3 space-y-3 text-sm leading-relaxed">
          <Block label="What happened" text={explanation.whatHappened} />
          <Block label="Where" text={explanation.where} />
          <Block label="When" text={explanation.when} />
          <List label="What the record supports" items={explanation.whatWeKnow} />
          <List label="What it does not say" items={explanation.whatWeDoNotKnow} />
          <Block label="Why it might matter" text={explanation.whyItMatters} />
          <p className="text-xs text-muted">
            Generated {explanation.generatedAt}. Sources:{" "}
            {explanation.sources.map((source) => source.name).join(", ")}.
          </p>
        </div>
      ) : null}
    </div>
  );
}

function Block({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <h3 className="text-xs tracking-wide text-muted">{label}</h3>
      <p className="mt-1">{text}</p>
    </div>
  );
}

function List({ label, items }: { label: string; items: string[] }) {
  return (
    <div>
      <h3 className="text-xs tracking-wide text-muted">{label}</h3>
      <ul className="mt-1 list-disc space-y-1 pl-4">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
