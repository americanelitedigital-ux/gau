// Rules for the contact form (backend phase B1), shared by the browser and the server.
// The browser uses them for instant feedback; the server applies them again, because a browser can be bypassed.
// Plain JavaScript with no imports, so the same file runs in the page bundle, in the Vercel Function and in tests.

/** Topics a visitor can pick. The value is what the server receives; the label is what people see. */
export const TOPICS = [
  { value: "courses", label: "Choosing a course" },
  { value: "enrollment", label: "Enrollment or payment" },
  { value: "access", label: "Signing in or course access" },
  { value: "other", label: "Something else" },
];

/** Length limits, in characters. */
export const LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  message: { min: 10, max: 5000 },
};

/** A person needs at least this long to fill in the form; faster submissions are treated as automated. */
export const MIN_FILL_MS = 3000;

/** Largest request the server accepts (the longest valid message is well under this). */
export const MAX_BODY_BYTES = 16 * 1024;

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:".]+(\.[^\s@<>()[\]\\,;:".]+)*\.[^\s@<>()[\]\\,;:".]{2,}$/;

/** Text cleaned the same way everywhere: control characters removed, line endings unified, ends trimmed. */
function clean(v) {
  if (typeof v !== "string") return "";
  return v.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

/**
 * @typedef {{ name: string, email: string, topic: string, message: string, updates: boolean }} ContactValue
 * @typedef {Partial<Record<"name" | "email" | "topic" | "message", string>>} ContactErrors
 */

/**
 * Checks a submission. Returns the cleaned value and, per field, a message written for the visitor.
 * @param {Record<string, unknown> | null | undefined} input
 * @returns {{ ok: boolean, errors: ContactErrors, value: ContactValue }}
 */
export function validateContact(input) {
  /** @type {ContactValue} */
  const value = {
    name: clean(input?.name).replace(/\s+/g, " "),
    email: clean(input?.email),
    topic: clean(input?.topic),
    message: clean(input?.message),
    updates: input?.updates === true,
  };
  /** @type {ContactErrors} */
  const errors = {};

  if (!value.name) errors.name = "Enter your name.";
  else if (value.name.length < LIMITS.name.min) errors.name = `Use at least ${LIMITS.name.min} characters.`;
  else if (value.name.length > LIMITS.name.max) errors.name = `Use ${LIMITS.name.max} characters or fewer.`;

  if (!value.email) errors.email = "Enter your email address.";
  else if (value.email.length > LIMITS.email.max || !EMAIL.test(value.email))
    errors.email = "Enter an email address like name@example.com.";

  if (!TOPICS.some((t) => t.value === value.topic)) errors.topic = "Choose a topic.";

  if (!value.message) errors.message = "Enter your message.";
  else if (value.message.length < LIMITS.message.min) errors.message = `Write at least ${LIMITS.message.min} characters.`;
  else if (value.message.length > LIMITS.message.max) errors.message = "Use 5,000 characters or fewer.";

  return { ok: Object.keys(errors).length === 0, errors, value };
}

/** The label for a topic value, for the email GAU receives. */
export function topicLabel(value) {
  return TOPICS.find((t) => t.value === value)?.label ?? value;
}
