import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { TopNav } from "@/components/TopNav";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session?.userId) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  const solves = await prisma.solve.findMany({
    where: { userId: session.userId },
    orderBy: { solvedAt: "desc" },
  });

  if (!user) {
    redirect("/");
  }

  return (
    <>
      <TopNav user={user} />
      <main className="flex-1 p-6 md:p-12 max-w-7xl mx-auto w-full">
        <DashboardClient initialSolves={solves} />
      </main>
    </>
  );
}
