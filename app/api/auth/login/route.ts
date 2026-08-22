import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, sessionCookieOptions, SESSION_COOKIE_NAME } from "@/lib/session";

// Backend auth endpoint path. Override with AUTH_LOGIN_PATH if your backend
// exposes it somewhere other than /api/v1/auth/login.
const LOGIN_PATH = process.env.AUTH_LOGIN_PATH || "/api/v1/auth/login";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json({ success: false, error: "ایمیل و رمز عبور الزامی است" }, { status: 400 });
    }

    if (!process.env.NEXT_PUBLIC_API_URL) {
      return NextResponse.json(
        { success: false, error: "پیکربندی سرور ناقص است" },
        { status: 500 },
      );
    }

    const backendRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${LOGIN_PATH}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });

    if (!backendRes.ok) {
      let error = "ایمیل یا رمز عبور نادرست است";
      try {
        const errBody = await backendRes.json();
        error = errBody?.message || errBody?.error || error;
      } catch {
        // ignore non-JSON error body
      }
      return NextResponse.json({ success: false, error }, { status: backendRes.status === 401 ? 401 : 400 });
    }

    // Backend confirmed the credentials are valid; issue our own signed
    // session cookie so the frontend's API routes can verify requests
    // without depending on the backend's token format.
    const sessionToken = await createSessionToken({ email });

    const res = NextResponse.json({ success: true });
    res.cookies.set(SESSION_COOKIE_NAME, sessionToken, sessionCookieOptions);
    return res;
  } catch {
    return NextResponse.json({ success: false, error: "خطای غیرمنتظره" }, { status: 500 });
  }
}
