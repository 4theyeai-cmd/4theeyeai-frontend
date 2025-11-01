import { NextRequest, NextResponse } from "next/server";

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

    // Mock created user
    return NextResponse.json({ success: true, userId: "mock-user-1" });
  } catch (e) {
    return NextResponse.json({ success: false, error: "خطای غیرمنتظره" }, { status: 500 });
  }
}


