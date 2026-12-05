"use client";

// The contact form (backend phase B1). It checks the fields in the browser with the same rules the server uses
// (shared/contact-rules.mjs), then posts JSON to the contact function (server/contact.mjs).
// Until the function is switched to live mode, the server checks each message and drops it: nothing is sent or
// stored, and the form says so. The "send me updates" box is not shown until its consent wording is approved.

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { LIMITS, TOPICS, validateContact } from "../../shared/contact-rules.mjs";
import { isStaging } from "@/lib/site-mode";
import { AlertTriangle, CheckCircle, InfoCircle } from "./icons";

type Field = "name" | "email" | "topic" | "message";
type Errors = Partial<Record<Field, string>>;
type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; mode: "test" | "live" }
  | { kind: "error"; message: string };

const ENDPOINT = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || "/api/contact/";
const ORDER: Field[] = ["name", "email", "topic", "message"];

const input =
  "block w-full rounded-xl border border-line bg-white px-4 text-base text-ink shadow-[0_6px_20px_-14px_rgb(12_26_51/0.35)] placeholder:text-ink-muted/80 focus:border-indigo-700 aria-invalid:border-burgundy";

export function ContactForm() {
  const id = useId();
  const startedAt = useRef(0);
  const statusRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  // The server rejects forms sent within a few seconds of opening (a sign of a bot), so note when it opened
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (status.kind === "sent" || status.kind === "error") statusRef.current?.focus();
  }, [status]);

  function showErrors(form: HTMLFormElement, found: Errors) {
    setErrors(found);
    const first = ORDER.find((f) => found[f]);
    if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const check = validateContact({
      name: data.get("name"),
      email: data.get("email"),
      topic: data.get("topic"),
      message: data.get("message"),
    });
    if (!check.ok) {
      setStatus({ kind: "idle" });
      showErrors(form, check.errors);
      return;
    }
    setErrors({});
    setStatus({ kind: "sending" });
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...check.value, website: data.get("website") ?? "", startedAt: startedAt.current }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) {
        form.reset();
        startedAt.current = Date.now();
        setStatus({ kind: "sent", mode: body.mode === "live" ? "live" : "test" });
        return;
      }
      if (res.status === 400 && body.errors) {
        setStatus({ kind: "idle" });
        showErrors(form, body.errors);
        return;
      }
      setStatus({ kind: "error", message: body.error || "Your message could not be sent just now. Please try again later." });
    } catch {
      setStatus({ kind: "error", message: "Your message could not be sent. Check your connection and try again." });
    }
  }

  const field = (name: Field) => ({
    id: `${id}-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
    onChange: () => {
      if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
  });
  const error = (name: Field) =>
    errors[name] ? (
      <p id={`${id}-${name}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-burgundy">
        <AlertTriangle className="size-4 shrink-0" />
        {errors[name]}
      </p>
    ) : null;
  const label = (name: Field, text: string) => (
    <label htmlFor={`${id}-${name}`} className="mb-1.5 block text-sm font-semibold text-ink">
      {text} <span className="font-normal text-ink-muted">(required)</span>
    </label>
  );

  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
      <h2 className="text-2xl font-extrabold tracking-tight text-ink">Send a message</h2>

      {isStaging ? (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-paper-deep p-3 text-sm text-ink-muted">
          <InfoCircle className="mt-0.5 size-4 shrink-0 text-indigo-700" />
          <span>
            <strong className="text-ink">Test mode.</strong> Messages are checked but not sent or stored, until GAU
            approves the form.
          </span>
        </p>
      ) : null}

      <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="outline-none">
        {status.kind === "sent" ? (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-emerald/30 bg-emerald-tint p-4 text-ink">
            <CheckCircle className="mt-0.5 size-5 shrink-0 text-emerald" />
            <span>
              {status.mode === "live"
                ? "Thank you. Your message has been sent."
                : "Test mode: your message passed every check. It was not sent or stored."}
            </span>
          </p>
        ) : null}
        {status.kind === "error" ? (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-burgundy/30 bg-burgundy-tint p-4 text-ink">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-burgundy" />
            <span>{status.message}</span>
          </p>
        ) : null}
      </div>

      <form noValidate onSubmit={onSubmit} className="mt-6 grid gap-5" aria-label="Contact form">
        <div>
          {label("name", "Your name")}
          <input {...field("name")} type="text" autoComplete="name" maxLength={LIMITS.name.max} className={`${input} min-h-12`} />
          {error("name")}
        </div>
        <div>
          {label("email", "Email address")}
          <input
            {...field("email")}
            type="email"
            autoComplete="email"
            inputMode="email"
            maxLength={LIMITS.email.max}
            className={`${input} min-h-12`}
          />
          {error("email")}
        </div>
        <div>
          {label("topic", "Topic")}
          <select {...field("topic")} defaultValue="" className={`${input} min-h-12`}>
            <option value="" disabled>
              Choose a topic
            </option>
            {TOPICS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          {error("topic")}
        </div>
        <div>
          {label("message", "Message")}
          <textarea {...field("message")} rows={6} maxLength={LIMITS.message.max} className={`${input} py-3`} />
          {error("message")}
        </div>

        {/* Hidden from people and screen readers; automated form-fillers tend to fill it in */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={`${id}-website`}>Leave this field empty</label>
          <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div>
          <button
            type="submit"
            disabled={status.kind === "sending"}
            className="inline-flex min-h-12 items-center btn-shine rounded-lg bg-brand-ink px-7 font-semibold text-white shadow-[0_10px_24px_-10px_rgb(168_95_12/0.8)] transition hover:bg-brand-press disabled:cursor-wait disabled:opacity-70"
          >
            {status.kind === "sending" ? "Sending…" : "Send message"}
          </button>
        </div>
      </form>
    </div>
  );
}
