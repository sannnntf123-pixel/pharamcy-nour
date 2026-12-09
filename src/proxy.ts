import { NextResponse, type NextRequest } from "next/server";

// HTTP Basic Auth for the single pharmacy account.
// Credentials come from AUTH_USERNAME / AUTH_PASSWORD (see .env.example); never commit them.

const REALM = 'Basic realm="Pharmacie Al-Nour", charset="UTF-8"';

/** Compares in constant time so the password can't be guessed from response timing. */
function safeEqual(a: string, b: string) {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return diff === 0;
}

function decodeBasic(header: string | null): [string, string] | null {
  if (!header?.startsWith("Basic ")) return null;
  try {
    const bytes = Uint8Array.from(atob(header.slice(6).trim()), (c) => c.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);
    const i = decoded.indexOf(":");
    return i < 0 ? null : [decoded.slice(0, i), decoded.slice(i + 1)];
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const user = process.env.AUTH_USERNAME;
  const pass = process.env.AUTH_PASSWORD;

  // Fail closed: without configured credentials nobody gets in.
  if (!user || !pass) {
    return new NextResponse("Login is not configured. Set AUTH_USERNAME and AUTH_PASSWORD in .env.local.", { status: 500 });
  }

  const creds = decodeBasic(request.headers.get("authorization"));
  if (creds) {
    // Evaluate both so a wrong username takes as long as a wrong password.
    const okUser = safeEqual(creds[0], user);
    const okPass = safeEqual(creds[1], pass);
    if (okUser && okPass) return NextResponse.next();
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": REALM },
  });
}

export const config = {
  // Everything (pages and /api) except Next's static build assets.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
