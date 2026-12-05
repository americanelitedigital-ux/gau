// Vercel Function for the contact form: https://<site>/api/contact/
// Vercel runs every file in this folder as a function. The logic lives in server/contact.mjs; see there for
// test mode, live mode and the settings it reads. Methods not exported here get "405 Method Not Allowed".

import { contactRoute } from "../server/contact.mjs";

export function POST(request) {
  return contactRoute(request, process.env);
}

export function OPTIONS(request) {
  return contactRoute(request, process.env);
}
