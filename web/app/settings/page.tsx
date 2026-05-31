import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { TopNav } from "@/components/TopNav";
import CopyButton from "./CopyButton";


export default async function SettingsPage() {
  const session = await getSession();
  if (!session?.userId) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  if (!user) {
    redirect("/");
  }

  return (
    <>
      <TopNav user={user} />
      <main className="flex-1 p-6 md:p-12 max-w-4xl mx-auto w-full pb-24">
        <h1 className="hero-font text-5xl mb-12">Settings</h1>
        
        <div className="bg-card p-8 md:p-12 rounded-[32px] border border-border/50 shadow-sm space-y-12">
          <div>
            <h2 className="text-2xl font-bold mb-6">Profile</h2>
            <div className="flex items-center gap-6">
              {user.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.image} alt={user.name || "User"} className="w-20 h-20 rounded-full ring-4 ring-muted" />
              )}
              <div>
                <p className="text-2xl font-bold mb-1">{user.name}</p>
                <p className="text-lg text-muted-foreground">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="border-t border-border/50 pt-12">
            <h2 className="text-2xl font-bold mb-4">Extension Setup</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl">
              To log problems directly from LeetCode, install our Chrome Extension and paste this API key into it. Keep it secret!
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 bg-muted/30 p-4 rounded-3xl border border-border/50">
              <code className="px-4 py-2 flex-1 text-lg font-mono overflow-x-auto text-foreground font-semibold">
                {user.apiKey}
              </code>
              <CopyButton text={user.apiKey} />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
