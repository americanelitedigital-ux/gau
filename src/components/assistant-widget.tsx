"use client";

// "Ask GAU" panel (backend phase B6). In "basic" mode it searches the site's approved content and must not be
// described as AI; in "on" mode Claude answers (see server/assistant.mjs for the modes). The conversation lives in this page's memory only: nothing is saved in the
// browser, and it is gone when the page is closed or reloaded.

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CloseIcon, InfoCircle } from "@/components/icons";

type Mode = "basic" | "test" | "on";
type PageLink = { label: string; path: string };
type Message = { role: "user" | "assistant"; text: string; links?: PageLink[] };

const ENDPOINT = "/api/assistant/";
const MAX_QUESTION = 600;
const MAX_SENT = 11; // the server accepts up to 12 messages and uses the latest 8
const SUBTITLE: Record<Mode, string> = {
  basic: "Finds answers on this website",
  test: "Test mode: sample replies only",
  on: "AI answers from this website",
};
const STARTERS = ["Which courses are free?", "How do I enroll in a course?", "What is the refund policy?"];
const FALLBACK_ERROR = "Sorry, the assistant could not answer just now. Please try again later, or contact GAU.";

function ChatIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
      <path d="M8.5 11h.01M12 11h.01M15.5 11h.01" />
    </svg>
  );
}

export function AssistantWidget({ mode }: { mode: Mode }) {
  const id = useId();
  const panelId = `${id}-panel`;
  const titleId = `${id}-title`;
  const inputId = `${id}-input`;
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  // Focus the question box when the panel opens, and give focus back to the button when it closes
  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (wasOpen.current) launcherRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  // Show the newest question at the top, so a long answer is read from its start
  useEffect(() => {
    const log = logRef.current;
    const asked = log?.querySelectorAll<HTMLElement>("[data-question]");
    const last = asked?.[asked.length - 1];
    if (log && last) log.scrollTop += last.getBoundingClientRect().top - log.getBoundingClientRect().top - 12;
  }, [messages, pending]);

  async function ask(text: string) {
    const q = text.trim().slice(0, MAX_QUESTION);
    if (!q || pending) return;
    const history = messages.map((m) => ({ role: m.role, text: m.text }));
    const payload = [...history, { role: "user" as const, text: q }].slice(-MAX_SENT);
    setMessages((m) => [...m, { role: "user", text: q }]);
    setQuestion("");
    setError("");
    setPending(true);
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: payload }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.ok || typeof body.answer !== "string") throw new Error(body.error || FALLBACK_ERROR);
      setMessages((m) => [...m, { role: "assistant", text: body.answer, links: Array.isArray(body.links) ? body.links : [] }]);
    } catch (e) {
      // Take the unanswered question back out of the conversation and return it to the box to try again
      setMessages((m) => m.slice(0, -1));
      setQuestion(q);
      setError(e instanceof Error && e.message ? e.message : FALLBACK_ERROR);
    } finally {
      setPending(false);
      inputRef.current?.focus();
    }
  }

  return (
    <>
      {!open && (
        <button
          ref={launcherRef}
          type="button"
          aria-expanded={false}
          aria-controls={panelId}
          onClick={() => setOpen(true)}
          data-ask-gau=""
          className="fixed right-4 bottom-4 z-30 inline-flex items-center gap-2 rounded-full bg-indigo-900 px-4 py-3 font-semibold text-white shadow-[0_12px_28px_-10px_rgb(17_24_39/0.55)] transition hover:-translate-y-0.5 hover:bg-indigo-800 sm:right-6 sm:bottom-22"
        >
          <ChatIcon className="size-5" />
          Ask GAU
        </button>
      )}

      {open && (
        <section
          id={panelId}
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          className="fixed inset-x-3 bottom-3 z-50 flex max-h-[min(38rem,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_24px_60px_-20px_rgb(17_24_39/0.45)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[25rem]"
        >
          <header className="flex items-start justify-between gap-3 bg-indigo-900 px-5 py-4 text-white">
            <div>
              <h2 id={titleId} className="text-lg font-extrabold tracking-tight">
                Ask about GAU courses
              </h2>
              <p className="text-sm text-white/80">
                {SUBTITLE[mode]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close the assistant"
              className="grid size-9 shrink-0 place-items-center rounded-full text-white hover:bg-white/15"
            >
              <CloseIcon className="size-5" />
            </button>
          </header>

          <div ref={logRef} role="log" aria-live="polite" aria-relevant="additions" className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
            <p className="flex items-start gap-2 rounded-xl bg-paper-deep p-3 text-sm text-ink-muted">
              <InfoCircle className="mt-0.5 size-4 shrink-0 text-indigo-700" />
              <span>
                {mode === "basic"
                  ? "This searches our website for an answer; it isn’t a person. It can miss or misread a question, so check the course page before you enroll."
                  : "Answers come from this website’s content and can be wrong, so check the course page before you enroll."}{" "}
                Please don&rsquo;t share personal details. See our{" "}
                <Link href="/legal/privacy/" className="font-semibold text-indigo-700">
                  Privacy Policy
                </Link>
                .
              </span>
            </p>

            {messages.length === 0 && (
              <div>
                <p className="text-sm font-semibold text-ink">Try asking:</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {STARTERS.map((s) => (
                    <li key={s}>
                      <button
                        type="button"
                        onClick={() => ask(s)}
                        className="rounded-full border border-line bg-white px-3 py-1.5 text-sm text-ink hover:border-indigo-700 hover:text-indigo-700"
                      >
                        {s}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} data-question className="ml-8 rounded-2xl rounded-br-sm bg-brand-tint px-4 py-2.5 text-ink">
                  <span className="sr-only">You asked: </span>
                  <span className="whitespace-pre-line">{m.text}</span>
                </div>
              ) : (
                <div key={i} className="mr-4 rounded-2xl rounded-bl-sm border border-line px-4 py-2.5 text-ink">
                  <span className="sr-only">Answer: </span>
                  <span className="whitespace-pre-line">{m.text}</span>
                  {m.links && m.links.length > 0 && (
                    <ul className="mt-2 space-y-1 text-sm">
                      {m.links.map((l) => (
                        <li key={l.path}>
                          <Link href={l.path} className="font-semibold text-indigo-700" onClick={() => setOpen(false)}>
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ),
            )}

            {pending && <p className="text-sm text-ink-muted">Looking that up&hellip;</p>}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(question);
            }}
            className="border-t border-line px-5 py-4"
          >
            {error && (
              <p role="alert" className="mb-2 text-sm font-medium text-burgundy">
                {error}
              </p>
            )}
            <label htmlFor={inputId} className="mb-1.5 block text-sm font-semibold text-ink">
              Your question
            </label>
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                id={inputId}
                rows={2}
                maxLength={MAX_QUESTION}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask(question);
                  }
                }}
                className="min-h-11 flex-1 resize-none rounded-xl border border-line px-3 py-2 text-ink focus:border-indigo-700"
              />
              <button
                type="submit"
                disabled={pending || !question.trim()}
                className="min-h-11 rounded-xl bg-brand-ink px-4 font-semibold text-white hover:bg-brand-press disabled:cursor-not-allowed disabled:opacity-50"
              >
                Send
              </button>
            </div>
          </form>
        </section>
      )}
    </>
  );
}
