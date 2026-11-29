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
  const roomId = Number(id);
  const { status } = await req.json();

  if (!["CLEAN", "OCCUPIED", "DIRTY", "MAINTENANCE"].includes(status)) {
    return NextResponse.json({ error: "Invalid room status" }, { status: 400 });
  }

  const room = await prisma.room.update({
    where: { id: roomId },
    data: { status },
  });

  return NextResponse.json({ room });
}
