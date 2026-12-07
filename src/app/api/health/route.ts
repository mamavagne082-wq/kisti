export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getDatabaseInfo, prisma } from "@/lib/prisma";

export async function GET() {
  const info = getDatabaseInfo();
  const safeInfo = {
    vercel: Boolean(process.env.VERCEL),
    hasUrl: info.hasUrl,
    sourceVar: info.sourceVar,
    scheme: info.scheme,
    isPostgres: info.isPostgres,
  };

  try {
    await prisma.$queryRawUnsafe("SELECT 1");
    const staffCount = await prisma.staff.count();
    return NextResponse.json({ ok: true, db: safeInfo, staffCount });
  } catch (e: any) {
    return NextResponse.json(
      {
        ok: false,
        db: safeInfo,
        errorCode: e?.code || null,
        errorHint: String(e?.message || "").split("\n")[0].slice(0, 180),
      },
      { status: 500 }
    );
  }
}
