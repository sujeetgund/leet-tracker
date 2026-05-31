import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const solves = await prisma.solve.findMany({
      where: { userId: session.userId },
      orderBy: { solvedAt: "desc" },
    });

    return NextResponse.json({ solves });
  } catch (error) {
    console.error("Fetch solves error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
