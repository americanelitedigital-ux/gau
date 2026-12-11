// Vercel Function for the AI assistant: https://<site>/api/assistant/
// The logic lives in server/assistant.mjs; see there for the off / test / on modes and the settings it reads.
// GET reports the mode and how many courses it knows (no AI call); POST answers a question.

import { assistantRoute } from "../server/assistant.mjs";

export function GET(request) {
  return assistantRoute(request, process.env);
}

export function POST(request) {
  return assistantRoute(request, process.env);
}

export function OPTIONS(request) {
  return assistantRoute(request, process.env);
}
