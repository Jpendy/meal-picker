import { getAuth } from "../../../../server/auth.ts";

// Better Auth answers every request under /api/auth: the Google redirect, the callback and sign-out.
export function GET(request: Request) {
  return getAuth().handler(request);
}

export function POST(request: Request) {
  return getAuth().handler(request);
}
