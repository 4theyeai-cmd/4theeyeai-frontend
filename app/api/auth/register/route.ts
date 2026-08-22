import { NextRequest, NextResponse } from "next/server";

// Backend auth endpoint path. Override with AUTH_REGISTER_PATH if your
// backend exposes it somewhere other than /api/v1/auth/register.
const REGISTER_PATH = process.env.AUTH_REGISTER_PATH || "/api/v1/auth/register";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim();
    const password = String(body?.password || "");
    const confirmPassword = String(body?.confirmPassword || "");

    if (!name || !email || !password || !confirmPassword) {
      return NextResponse.json({ success: false, error: "تمام فیلدها الزامی است" }, { status: 400 });
    }
    if (password !== confirmPassword) {
      return NextResponse.json({ success: false, error: "رمز عبور و تکرار آن یکسان نیستند" }, { status: 400 });
    }

    if (!process.env.NEXT_PUBLIC_API_URL) {
      return NextResponse.json(
        { success: false, error: "پیکربندی سرور ناقص است" },
        { status: 500 },
      );
    }

    const backendRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${REGISTER_PATH}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
      cache: "no-store",
    });

    const text = await backendRes.text();
    let json: Record<string, unknown> = {};
    try {
      json = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    } catch {
      json = {};
    }

    if (!backendRes.ok) {
      const error = (json.message as string) || (json.error as string) || "ثبت‌نام ناموفق بود";
      return NextResponse.json({ success: false, error }, { status: backendRes.status });
    }

    const userId = (json.userId ?? json.id ?? json.user_id) as string | number | undefined;
    return NextResponse.json({ success: true, userId: userId !== undefined ? String(userId) : undefined });
  } catch {
    return NextResponse.json({ success: false, error: "خطای غیرمنتظره" }, { status: 500 });
  }
}
