import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const solve = await prisma.solve.findUnique({
      where: { id },
    });

    if (!solve || solve.userId !== session.userId) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const updatedSolve = await prisma.solve.update({
      where: { id },
      data: { reviewed: true },
    });

    return NextResponse.json({ success: true, solve: updatedSolve });
  } catch (error) {
    console.error("Update solve error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
