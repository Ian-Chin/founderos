"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles } from "lucide-react";

type Msg = { role: "user" | "agent"; agent?: string; text: string };

export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "agent",
      agent: "Orchestrator",
      text: "Ask anything. I'll route to the right agent (TaskTriage, Health, Discipline, Startup, etc).",
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, open]);

  useEffect(() => {
    if (open) {
      // Wait for the slide-in transition before focusing.
      const t = setTimeout(() => inputRef.current?.focus(), 320);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }
  }, [open]);

  async function send() {
    const message = input.trim();
    if (!message || busy) return;
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: message }]);
    setBusy(true);
    try {
      const res = await fetch("/api/agents/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      setMsgs((m) => [
        ...m,
        {
          role: "agent",
          agent: data.agent ?? "Orchestrator",
          text: data.reply ?? data.error ?? "(no response)",
        },
      ]);
    } catch (e) {
      setMsgs((m) => [
        ...m,
        { role: "agent", agent: "Orchestrator", text: `Error: ${e instanceof Error ? e.message : "network"}` },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-30 grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-glow text-white shadow-[0_8px_24px_-8px_rgba(139,92,246,0.6)] transition hover:brightness-110"
        aria-label="Open chatbot"
      >
        <MessageSquare className="h-5 w-5" />
      </button>

      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden
      />

      {/* Slide-in panel */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-bg-elevated shadow-[-24px_0_60px_-30px_rgba(0,0,0,0.8)] transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="Agent chat"
      >
        <div className="flex items-center justify-between border-b border-line-subtle px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-accent to-accent-glow text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-tertiary">
                FounderOS
              </div>
              <div className="text-sm font-medium text-ink-primary">Agent Chat</div>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="grid h-8 w-8 place-items-center rounded-md text-ink-tertiary transition hover:bg-bg-hover hover:text-ink-primary"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-auto p-5">
          {msgs.map((m, i) => (
            <div
              key={i}
              className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
            >
              {m.role === "agent" && m.agent && (
                <div className="mb-0.5 font-mono text-[9px] uppercase tracking-wider text-ink-tertiary">
                  {m.agent}
                </div>
              )}
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 text-xs leading-relaxed ${
                  m.role === "user"
                    ? "bg-accent/15 text-ink-primary"
                    : "border border-line-subtle bg-bg-base text-ink-secondary"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {busy && (
            <div className="text-[11px] text-ink-tertiary">Routing through Orchestrator…</div>
          )}
          <div ref={endRef} />
        </div>

        <div className="border-t border-line-subtle p-4">
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask the OS…"
              className="flex-1 rounded-md border border-line bg-bg-base px-3 py-2.5 text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent/60 focus:outline-none focus:ring-1 focus:ring-accent/30"
            />
            <button
              onClick={send}
              disabled={busy || !input.trim()}
              className="grid h-9 w-9 place-items-center rounded-md bg-accent text-white transition hover:brightness-110 disabled:opacity-40"
              aria-label="Send"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
