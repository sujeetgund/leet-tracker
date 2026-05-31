import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Missing or invalid Authorization header" }, { status: 401 });
    }

    const apiKey = authHeader.split(" ")[1];
    if (!apiKey) {
      return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { apiKey },
    });

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, url, note, days, scheduleReview, topics, code } = body;

    if (!title || !url) {
      return NextResponse.json({ error: "Missing title or url" }, { status: 400 });
    }

    const solvedAt = new Date();
    const daysToReview = days ? parseInt(days, 10) : 10;
    const isScheduled = scheduleReview !== false; // defaults to true
    const reviewDue = isScheduled ? new Date(solvedAt.getTime() + daysToReview * 24 * 60 * 60 * 1000) : solvedAt;

    const existingSolve = await prisma.solve.findFirst({
      where: { userId: user.id, url },
    });

    // Merge existing topics with new topics
    let finalTopics: string[] = topics || [];
    if (existingSolve && existingSolve.topics) {
       const topicSet = new Set([...existingSolve.topics, ...finalTopics]);
       finalTopics = Array.from(topicSet);
    }

    let solve;
    if (existingSolve) {
      solve = await prisma.solve.update({
        where: { id: existingSolve.id },
        data: {
          title,
          note: note || existingSolve.note, // preserve old note if new is empty
          solvedAt,
          reviewDue,
          reviewed: !isScheduled,
          topics: finalTopics,
          code: code || existingSolve.code,
        },
      });
    } else {
      solve = await prisma.solve.create({
        data: {
          userId: user.id,
          title,
          url,
          note: note || null,
          solvedAt,
          reviewDue,
          reviewed: !isScheduled,
          topics: finalTopics,
          code: code || null,
        },
      });
    }

    return NextResponse.json({ success: true, solve });
  } catch (error) {
    console.error("Log error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
