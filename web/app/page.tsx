"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleLogin } from "@react-oauth/google";
import { BrainCircuit, Zap, CheckCircle2 } from "lucide-react";


export default function LandingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/me")
      .then((res) => {
        if (res.ok) router.push("/dashboard");
        else setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  const handleSuccess = async (credentialResponse: { credential?: string }) => {
    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: credentialResponse.credential }),
      });
      if (res.ok) {
        router.push("/dashboard");
      } else {
        setError("Login failed. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground overflow-hidden relative">
      
      {/* Decorative Blob */}
      <div className="absolute top-0 right-0 -mr-32 -mt-32 w-[600px] h-[600px] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />

      {/* Nav */}
      <nav className="flex items-center justify-between p-6 md:px-12 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-xl text-primary-foreground">
            <BrainCircuit size={24} strokeWidth={2.5} />
          </div>
          <span className="text-xl font-bold tracking-tight">LeetTracker</span>
        </div>
        <div className="scale-90 origin-right">
          <GoogleLogin
            onSuccess={handleSuccess}
            onError={() => setError("Google login failed")}
            shape="pill"
            theme="filled_black"
          />
        </div>
      </nav>

      {/* Hero */}
      <main className="max-w-7xl mx-auto px-6 md:px-12 pt-20 pb-32">
        <div className="max-w-4xl">
          <h1 className="hero-font text-6xl md:text-8xl leading-[0.95] tracking-tight mb-8">
            Master algorithms. <br />
            <span className="text-primary-deep drop-shadow-sm">Never forget</span> a solution.
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground font-medium mb-12 max-w-2xl leading-relaxed">
            The smartest way to track your LeetCode progress. Log your solves instantly with our Chrome extension and use spaced repetition to actually remember them.
          </p>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8">
             <div className="h-[44px] overflow-hidden rounded-full">
               <GoogleLogin
                  onSuccess={handleSuccess}
                  onError={() => setError("Google login failed")}
                  shape="pill"
                  theme="filled_black"
                  size="large"
                />
             </div>
             {error && <span className="text-destructive font-medium text-sm bg-destructive/10 px-4 py-2 rounded-full">{error}</span>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-24">
            <FeatureCard 
              icon={<Zap className="text-primary-foreground" size={24} />}
              title="One-Click Logging"
              desc="Click the extension on any LeetCode problem page to log your solution instantly. No context switching."
              color="bg-primary"
            />
            <FeatureCard 
              icon={<CheckCircle2 className="text-primary-foreground" size={24} />}
              title="Spaced Repetition"
              desc="We'll remind you to review the problem 10 days later to solidify the concepts in your memory."
              color="bg-accent-foreground text-background"
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, desc, color }: { icon: React.ReactNode, title: string, desc: string, color: string }) {
  return (
    <div className="group relative overflow-hidden bg-card p-8 rounded-3xl border border-border/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${color}`}>
        {icon}
      </div>
      <h3 className="text-2xl font-bold mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}
