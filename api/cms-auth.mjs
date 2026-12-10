// Vercel Function for staff sign-in to the content editor: https://<site>/api/cms-auth/
// The logic lives in server/cms-auth.mjs; see there for how sign-in works and the settings it reads.

import { cmsAuthRoute } from "../server/cms-auth.mjs";

export function GET(request) {
  return cmsAuthRoute(request, process.env);
}
