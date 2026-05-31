"use client";

import Link from "next/link";
import { User } from "@prisma/client";
import { BrainCircuit, Settings, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, DropdownMenuGroup } from "@/components/ui/dropdown-menu";

export function TopNav({ user }: { user: User }) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  };

  return (
    <nav className="border-b border-border/50 bg-card">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="bg-primary p-2.5 rounded-xl text-primary-foreground">
            <BrainCircuit size={24} strokeWidth={2.5} />
          </div>
          <span className="text-xl font-bold tracking-tight">LeetTracker</span>
        </Link>
        
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="font-semibold text-muted-foreground hover:text-foreground transition-colors hidden sm:block">
            Dashboard
          </Link>
          <div className="h-6 w-px bg-border/50 hidden sm:block" />
          
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-3 hover:opacity-80 transition-opacity outline-none rounded-full ring-offset-background focus-visible:ring-2 focus-visible:ring-ring">
                {user.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt={user.name || "User"} className="w-10 h-10 rounded-full" />
                )}
                <span className="font-semibold hidden sm:block">{user.name?.split(' ')[0]}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-[24px] p-2 border-border/50 shadow-xl mt-2">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="px-3 py-2 text-xs uppercase tracking-wider text-muted-foreground font-bold">My Account</DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator className="my-1" />
              <DropdownMenuItem className="rounded-[16px] cursor-pointer px-3 py-3 text-[15px] font-semibold flex items-center transition-colors" render={<Link href="/settings" />}>
                <Settings className="mr-3 h-5 w-5 opacity-70" />
                <span>Settings & Extension</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:bg-destructive/10 focus:text-destructive rounded-[16px] cursor-pointer px-3 py-3 text-[15px] font-semibold flex items-center transition-colors">
                <LogOut className="mr-3 h-5 w-5 opacity-70" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
}
