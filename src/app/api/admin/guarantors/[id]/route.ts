export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

type Ctx = { params: { id: string } };

export const DELETE = apiHandler(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  const res = await prisma.guarantor.deleteMany({ where: { id: ctx.params.id } });
  if (res.count === 0) throw new ApiError(404, "গ্যারান্টর পাওয়া যায়নি");
  return ok({ success: true });
});
