import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const reqId = Number(id);
  const { status } = await req.json();

  if (!["OPEN", "IN_PROGRESS", "DONE"].includes(status)) {
    return NextResponse.json({ error: "Invalid request status" }, { status: 400 });
  }

  const request = await prisma.serviceRequest.update({
    where: { id: reqId },
    data: { status },
  });

  return NextResponse.json({ request });
}
