import { NextResponse } from "next/server";
import { ApiError } from "./auth";
import { hasDatabaseUrl } from "./prisma";

export function ok(data: any = { success: true }) {
  return NextResponse.json(data);
}

/** Wrap an API handler so ApiError / unexpected errors become clean JSON. */
export function apiHandler(fn: (req: Request, ctx: any) => Promise<any>) {
  return async (req: Request, ctx: any) => {
    try {
      return await fn(req, ctx);
    } catch (e: any) {
      if (e instanceof ApiError) {
        return NextResponse.json({ error: e.message }, { status: e.status });
      }
      console.error("[API ERROR]", e);

      // Sanitize internal database / Prisma connection error messages
      const rawMsg = String(e?.message || "");
      let userMsg = "সার্ভারে সাময়িক সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।";
      if (!hasDatabaseUrl() && process.env.VERCEL) {
        userMsg = "ক্লাউড ডাটাবেজ (Neon/Postgres) সংযুক্ত নেই। Vercel → Storage থেকে Postgres/Neon কানেক্ট করে Redeploy করুন।";
      } else if (
        rawMsg.includes("Environment variable not found") ||
        rawMsg.includes("POSTGRES") ||
        rawMsg.includes("database") ||
        rawMsg.includes("Prisma") ||
        rawMsg.includes("prisma")
      ) {
        userMsg = "ডাটাবেজ সংযোগে সাময়িক সমস্যা হয়েছে। ক্লাউড ডাটাবেজ সংযোগ নিশ্চিত করুন।";
      } else if (rawMsg && !rawMsg.includes("Invocation")) {
        userMsg = rawMsg;
      }

      return NextResponse.json(
        { error: userMsg },
        { status: 500 }
      );
    }
  };
}

// Re-export client-safe helpers for server code convenience
export { taka, bnDate, calcLoan } from "./shared";
