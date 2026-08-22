import { randomUUID } from "crypto";
import { writeFile } from "fs/promises";
import path from "path";

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

// Only these MIME types are accepted; the extension used on disk is always
// derived from this whitelist, never from client-supplied input.
const ALLOWED_TYPES: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "audio/mpeg": "mp3",
};

export async function POST(req: NextRequest) {
  const session = await getSession(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const extension = ALLOWED_TYPES[file.type];
  if (!extension) {
    return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json({ error: "File too large" }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);

  const fileName = `audio_${randomUUID()}.${extension}`;
  const filePath = path.join(process.cwd(), "public", "recordings", fileName);

  await writeFile(filePath, uint8Array);

  return NextResponse.json({ message: "File saved", fileName });
}
