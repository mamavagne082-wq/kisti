export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

type Ctx = { params: { id: string } };

/** Delete a payment record (edit/fix mistakes) */
export const DELETE = apiHandler(async (_req: Request, ctx: Ctx) => {
  const session = await requireAdmin();
  if (session.role !== "ADMIN") throw new ApiError(403, "শুধুমাত্র এডমিন মুছতে পারবে");
  const res = await prisma.payment.deleteMany({ where: { id: ctx.params.id } });
  if (res.count === 0) throw new ApiError(404, "পেমেন্ট পাওয়া যায়নি");
  return ok({ success: true });
});
