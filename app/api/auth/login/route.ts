import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json({ success: false, error: "ایمیل و رمز عبور الزامی است" }, { status: 400 });
    }

    // Mock success; replace with real authentication call if available
    if (password.length >= 6) {
      return NextResponse.json({ success: true, token: "mock-token-123" });
    }

    return NextResponse.json({ success: false, error: "اعتبارسنجی ناموفق" }, { status: 401 });
  } catch (e) {
    return NextResponse.json({ success: false, error: "خطای غیرمنتظره" }, { status: 500 });
  }
}


