import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const authHeader = req.headers.get("Authorization");
  let userId = null;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const apiKey = authHeader.split(" ")[1];
    const user = await prisma.user.findUnique({ where: { apiKey } });
    if (user) userId = user.id;
  }

  if (!userId) {
    const session = await getSession();
    if (session?.userId) {
      userId = session.userId;
    }
  }

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, image: true, apiKey: true },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ user });
}
