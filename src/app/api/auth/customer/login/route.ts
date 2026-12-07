export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { apiHandler, ok } from "@/lib/utils";
import {
  CUSTOMER_COOKIE,
  ApiError,
  createCustomerToken,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";

export const POST = apiHandler(async (req: Request) => {
  const { mobile, pin } = await req.json();
  const rawMobile = String(mobile || "").trim();
  if (!rawMobile || !pin) throw new ApiError(400, "মোবাইল নম্বর ও পিন দিন");

  let clean = rawMobile.replace(/[^\d+]/g, "");
  if (clean.startsWith("+880")) clean = "0" + clean.slice(4);
  else if (clean.startsWith("880")) clean = "0" + clean.slice(3);
  else if (clean.startsWith("+88")) clean = clean.slice(3);
  else if (clean.length === 10 && clean.startsWith("1")) clean = "0" + clean;

  const candidates = Array.from(
    new Set([rawMobile, clean, "+88" + clean, "88" + clean].filter(Boolean))
  );

  const customer = await prisma.customer.findFirst({
    where: { OR: candidates.map((m) => ({ mobile: m })) },
  });
  if (!customer || !customer.isActive) throw new ApiError(401, "ভুল মোবাইল নম্বর অথবা পিন");

  const valid = await verifyPassword(String(pin), customer.pinHash);
  if (!valid) throw new ApiError(401, "ভুল মোবাইল নম্বর অথবা পিন");

  const token = await createCustomerToken({
    cid: customer.id,
    name: customer.name,
    mobile: customer.mobile,
  });
  setSessionCookie(CUSTOMER_COOKIE, token, 60 * 60 * 24 * 365);

  return ok({ success: true, name: customer.name });
});
