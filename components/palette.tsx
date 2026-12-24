"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, m as motion } from "framer-motion";
import { JUMP_GROUPS, accentColor, ASK_SUGGESTIONS, profile } from "@/lib/data";
import type { JumpItem } from "@/lib/types";
import { EASE } from "./motion";
import { Markdown } from "./markdown";
import { useDialog } from "./use-dialog";

type Mode = "jump" | "ask";
interface Msg {
  role: "user" | "assistant";
  text: string;
}

/* Slide-up bottom drawer — the console expands upward from the dock, never a
   floating box on top. Jump list reads like a grouped menu of real names. */
export default function CommandPalette({
  open,
  accent,
  onClose,
  onJump,
  initialMode = "jump",
}: {
  open: boolean;
  accent: string;
  onClose: () => void;
  onJump: (item: JumpItem) => void;
  initialMode?: Mode;
}) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [query, setQuery] = useState("");
  const [sel, setSel] = useState(0);
  const [askInput, setAskInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [sending, setSending] = useState(false);
  const conversationId = useRef<string | undefined>(undefined);
  // whichever field the current mode shows
  const fieldRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const keyNav = useRef(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode); // open in the mode the trigger asked for (⌘K → ask)
    } else {
      setQuery("");
      setSel(0);
    }
  }, [open, initialMode]);
  useDialog(open, fieldRef);

  // Each mode has its own field, so focus follows the mode as well.
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => fieldRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open, mode]);

  const groups = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return JUMP_GROUPS;
    return JUMP_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((it) =>
        (it.title + " " + it.hint + " " + it.file).toLowerCase().includes(q),
      ),
    })).filter((g) => g.items.length > 0);
  }, [query]);

  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const selKey = flat[sel]?.key;

  // Scroll the selected row into view only on keyboard nav (not on hover).
  useEffect(() => {
    if (!keyNav.current) return;
    keyNav.current = false;
    if (selKey) rowRefs.current[selKey]?.scrollIntoView({ block: "nearest" });
  }, [sel, selKey]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, sending]);

  function onSearchKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      keyNav.current = true;
      setSel((s) => Math.min(s + 1, flat.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      keyNav.current = true;
      setSel((s) => Math.max(s - 1, 0));
    } else if (e.key === "Enter") {
      const it = flat[sel] ?? flat[0];
      if (it) onJump(it);
    }
  }

  /* ── Ask AI — live via /api/ask (Azure AI Foundry Agent). ─────────────── */
  async function sendAsk(text = askInput) {
    const q = text.trim();
    if (!q || sending) return;
    setMessages((m) => [...m, { role: "user", text: q }]);
    setAskInput("");
    setSending(true);

    let reply: string | null = null;
    let problem = "I couldn't reach the assistant.";
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q, conversationId: conversationId.current }),
      });
      if (res.ok) {
        const data = await res.json();
        conversationId.current = data.conversationId; // keep the conversation for follow-ups
        reply = data.answer;
      } else if (res.status === 429) {
        problem = "That's a lot of questions in a short time. The assistant takes more in a few minutes.";
      }
    } catch {
      /* offline, or the reply was not JSON — the default message covers both */
    }

    if (reply !== null) {
      setMessages((m) => [...m, { role: "assistant", text: reply }]);
    } else {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: `${problem} Your question is back in the box, so you can send it again. You can also [email me](mailto:${profile.email}).`,
        },
      ]);
      setAskInput((typed) => typed || q);
    }
    setSending(false);
  }

  const tabStyle = (activeMode: Mode) =>
    mode === activeMode
      ? { background: accent, color: "var(--c-on-accent)" }
      : { background: "var(--c-active)", color: "var(--c-ink-muted)" };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 z-[999] flex items-end justify-center"
          style={{ background: "var(--c-scrim)" }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Console"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.34, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[70dvh] max-h-[460px] w-full sm:h-[50vh] max-w-[1480px] flex-col overflow-hidden border-x border-t border-line-mid bg-panel"
            style={{ boxShadow: "var(--shadow-pop)" }}
          >
            {/* header — console identity + mode tabs */}
            <div className="flex flex-none items-center gap-3 border-b border-line bg-chrome px-4 py-[9px]">
              <span className="flex items-center gap-[7px] font-mono text-[11px] tracking-[1.5px] text-ink-lower">
                <span className="dot inline-block h-[7px] w-[7px] bg-accent-blue" />
                CONSOLE
              </span>
              <div className="ml-auto flex items-center gap-2">
                <button
                  onClick={() => setMode("jump")}
                  aria-pressed={mode === "jump"}
                  className="flex h-11 cursor-pointer items-center px-[13px] font-mono text-[12px] sm:h-7"
                  style={tabStyle("jump")}
                >
                  jump
                </button>
                <button
                  onClick={() => setMode("ask")}
                  aria-pressed={mode === "ask"}
                  className="flex h-11 cursor-pointer items-center px-[13px] font-mono text-[12px] sm:h-7"
                  style={tabStyle("ask")}
                >
                  ask AI
                </button>
                <button
                  onClick={onClose}
                  className="ml-1 flex h-11 items-center border border-line-mid px-[13px] font-mono text-[11px] text-ink-muted transition-colors hover:text-ink sm:h-7 sm:px-[9px]"
                >
                  <span className="sm:hidden">close</span>
                  <span className="hidden sm:inline">
                    <span className="sr-only">close console, </span>esc
                  </span>
                </button>
              </div>
            </div>

            {/* ── JUMP ─────────────────────────────────────────────────── */}
            {mode === "jump" && (
              <>
                <div
                  id="jump-list"
                  role="listbox"
                  aria-label="Places on this site"
                  className="min-h-0 flex-1 overflow-y-auto px-2 py-2"
                >
                  {groups.map((g) => (
                    <div key={g.label} role="group" aria-label={g.label} className="mb-1">
                      <div aria-hidden className="px-3 py-[6px] font-mono text-[11px] tracking-[1.5px] text-ink-lower">
                        {g.label}
                      </div>
                      {g.items.map((it) => {
                        const on = it.key === selKey;
                        return (
                          <button
                            key={it.key}
                            id={`jump-${it.key}`}
                            role="option"
                            aria-selected={on}
                            tabIndex={-1}
                            ref={(el) => {
                              rowRefs.current[it.key] = el;
                            }}
                            onClick={() => onJump(it)}
                            onMouseEnter={() =>
                              setSel(flat.findIndex((f) => f.key === it.key))
                            }
                            className="flex min-h-[44px] w-full items-center gap-[11px] px-3 py-[9px] text-left sm:min-h-0"
                            style={{
                              background: on ? "var(--c-active)" : "transparent",
                              borderLeft: `2px solid ${on ? accent : "transparent"}`,
                            }}
                          >
                            <span
                              className="dot inline-block h-2 w-2 flex-none"
                              style={{ background: accentColor[it.accent] }}
                            />
                            <span className="min-w-0 text-[15px] text-ink sm:text-[13px]">
                              {it.title}
                            </span>
                            <span className="hidden flex-none text-[12.5px] text-ink-ghost sm:inline">
                              {it.hint}
                            </span>
                            <span className="ml-auto hidden flex-none font-mono text-[11px] text-ink-lower sm:inline">
                              {it.file}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                  {flat.length === 0 && (
                    <div className="px-3 py-[16px] text-[13px] text-ink-ghost">
                      Nothing matches “{query}”. Try the{" "}
                      <span className="text-accent-blue">ask AI</span> tab.
                    </div>
                  )}
                </div>

                {/* prompt row at bottom — terminal feel */}
                <div className="flex flex-none items-center gap-[10px] border-t border-line bg-code px-4 py-[12px]">
                  <span className="font-mono text-[13px] text-accent-blue">▸</span>
                  <input
                    ref={(el) => {
                      fieldRef.current = el;
                    }}
                    role="combobox"
                    aria-label="Filter places"
                    aria-expanded="true"
                    aria-controls="jump-list"
                    aria-activedescendant={selKey ? `jump-${selKey}` : undefined}
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setSel(0);
                    }}
                    onKeyDown={onSearchKey}
                    placeholder="type to filter — a role, project, skill…"
                    className="min-w-0 flex-1 bg-transparent font-mono text-[16px] text-ink placeholder:text-ink-low sm:text-[13px]"
                  />
                  <span className="hidden font-mono text-[11px] text-ink-lower sm:inline">
                    ↑↓ move · ↵ open · esc close
                  </span>
                </div>
              </>
            )}

            {/* ── ASK ──────────────────────────────────────────────────── */}
            {mode === "ask" && (
              <>
                <div
                  ref={scrollRef}
                  role="log"
                  aria-label="Conversation"
                  tabIndex={0}
                  className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-[14px]"
                >
                  {messages.length === 0 && (
                    <div className="text-[15px] leading-[1.5] text-ink-muted sm:text-[13px]">
                      <p className="max-w-[60ch]">
                        Ask about my work, or start with one of these. Answers come
                        from an AI, so check anything important against my résumé.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {ASK_SUGGESTIONS.map((q) => (
                          <button
                            key={q}
                            onClick={() => sendAsk(q)}
                            className="min-h-[44px] border border-line-mid bg-card px-3 py-[6px] text-left text-ink-soft transition-colors hover:border-line-hover sm:min-h-0"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {messages.map((m, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, ease: EASE }}
                      className="flex"
                      style={{
                        justifyContent:
                          m.role === "user" ? "flex-end" : "flex-start",
                      }}
                    >
                      <div
                        className="max-w-[80%] px-[13px] py-[9px] text-[15px] leading-[1.45] sm:text-[13px]"
                        style={
                          m.role === "user"
                            ? { background: accent, color: "var(--c-on-accent)" }
                            : {
                              background: "var(--c-active)",
                              color: "var(--c-ink-soft)",
                              border: "1px solid var(--c-line-mid)",
                            }
                        }
                      >
                        {m.role === "assistant" ? (
                          <Markdown text={m.text} />
                        ) : (
                          m.text
                        )}
                      </div>
                    </motion.div>
                  ))}
                  {sending && (
                    <div role="status" className="self-start font-mono text-[12px] text-accent-teal">
                      assistant is thinking
                      <span className="animate-blink">…</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-none items-end gap-[9px] border-t border-line bg-code px-[14px] py-3">
                  <textarea
                    ref={(el) => {
                      fieldRef.current = el;
                    }}
                    aria-label="Your question"
                    maxLength={2000}
                    rows={1}
                    value={askInput}
                    onChange={(e) => setAskInput(e.target.value)}
                    onKeyDown={(e) => {
                      // Enter sends; Shift+Enter inserts a newline.
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendAsk();
                      }
                    }}
                    placeholder="ask about my experience, projects, stack…"
                    className="max-h-[120px] flex-1 resize-none border border-line-mid bg-card px-3 py-[10px] text-[16px] leading-[1.45] text-ink [field-sizing:content] placeholder:text-ink-low sm:text-[13px]"
                  />
                  <motion.button
                    onClick={() => sendAsk()}
                    disabled={sending || !askInput.trim()}
                    whileTap={{ scale: 0.96 }}
                    className="flex min-h-[44px] items-center disabled:opacity-60 sm:min-h-0 whitespace-nowrap font-mono text-[12.5px] font-bold"
                    style={{
                      background: accent,
                      color: "var(--c-on-accent)",
                      padding: "10px 14px",
                    }}
                  >
                    send ↵
                  </motion.button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
