"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Calendar, CheckCircle2, Clock, Link as LinkIcon, BrainCircuit, Activity, Code2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

type Solve = {
  id: string;
  title: string;
  url: string;
  note: string | null;
  solvedAt: string;
  reviewDue: string;
  reviewed: boolean;
  topics: string[];
  code?: string | null;
};

export default function DashboardClient({ initialSolves }: { initialSolves: Solve[] }) {
  const [solves, setSolves] = useState<Solve[]>(initialSolves);
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  const allTopics = Array.from(
    new Set(solves.flatMap(s => s.topics || []))
  ).sort();

  const filteredSolves = selectedTopic
    ? solves.filter(s => s.topics && s.topics.includes(selectedTopic))
    : solves;

  const dueForReview = filteredSolves.filter(
    (s) => !s.reviewed && new Date(s.reviewDue) <= new Date()
  );

  const markReviewed = async (id: string) => {
    try {
      const res = await fetch(`/api/solves/${id}/reviewed`, { method: "PATCH" });
      if (res.ok) {
        setSolves((prev) =>
          prev.map((s) => (s.id === id ? { ...s, reviewed: true } : s))
        );
        toast.success("Marked as reviewed! Great job.");
      } else {
        toast.error("Failed to update status.");
      }
    } catch {
      toast.error("Network error.");
    }
  };

  return (
    <div className="space-y-12 pb-24">
      {/* Topics Filter */}
      {allTopics.length > 0 && (
        <section className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedTopic(null)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${!selectedTopic ? 'bg-primary text-primary-foreground' : 'bg-card border border-border/50 text-muted-foreground hover:text-foreground'}`}
          >
            All Solves
          </button>
          {allTopics.map(topic => (
            <button
              key={topic}
              onClick={() => setSelectedTopic(topic)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${selectedTopic === topic ? 'bg-primary text-primary-foreground' : 'bg-card border border-border/50 text-muted-foreground hover:text-foreground'}`}
            >
              {topic}
            </button>
          ))}
        </section>
      )}

      {/* Stats Summary */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title={selectedTopic ? `${selectedTopic} Solved` : "Total Solved"} value={filteredSolves.length} icon={<CheckCircle2 size={20} />} />
        <StatCard title="Due Review" value={dueForReview.length} icon={<Clock size={20} />} highlight={dueForReview.length > 0} />
        <ActivityHeatmap solves={filteredSolves} />
      </section>

      {/* Review Queue */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-primary/20 text-primary-foreground p-2 rounded-xl">
            <BrainCircuit size={20} />
          </div>
          <h2 className="text-3xl font-bold tracking-tight">Review Queue</h2>
        </div>
        
        {dueForReview.length === 0 ? (
          <div className="bg-card border border-border/50 rounded-3xl p-12 text-center shadow-sm">
            <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground">
              <CheckCircle2 size={32} />
            </div>
            <p className="text-xl font-bold mb-2">You&apos;re all caught up!</p>
            <p className="text-muted-foreground">Keep solving new problems on LeetCode.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dueForReview.map((solve) => (
              <ReviewCard key={solve.id} solve={solve} onMark={() => markReviewed(solve.id)} />
            ))}
          </div>
        )}
      </section>

      {/* History */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-card border border-border/50 p-2 rounded-xl text-foreground">
            <Calendar size={20} />
          </div>
          <h2 className="text-3xl font-bold tracking-tight">Recent Solves</h2>
        </div>
        
        <div className="bg-card rounded-3xl border border-border/50 overflow-hidden shadow-sm">
          {filteredSolves.length === 0 ? (
             <div className="p-8 text-center text-muted-foreground">No solves recorded yet.</div>
          ) : (
            <div className="divide-y divide-border/50">
              {filteredSolves.slice(0, 20).map((solve) => (
                <div key={solve.id} className="p-5 sm:p-6 hover:bg-muted/30 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-lg mb-1 flex flex-wrap items-center gap-3">
                      {solve.title}
                      {!solve.reviewed && (
                        <span className="text-xs font-semibold px-2 py-1 bg-primary/20 text-primary-foreground rounded-full">
                          Review due {format(new Date(solve.reviewDue), "MMM d")}
                        </span>
                      )}
                    </h4>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5">
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <Clock size={14} />
                        {format(new Date(solve.solvedAt), "MMM d, yyyy")}
                      </p>
                      {solve.topics && solve.topics.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {solve.topics.slice(0, 3).map(t => (
                            <span key={t} className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-muted rounded-md text-muted-foreground">{t}</span>
                          ))}
                          {solve.topics.length > 3 && (
                            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-muted rounded-md text-muted-foreground">+{solve.topics.length - 3}</span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {solve.code && (
                      <Dialog>
                        <DialogTrigger render={<Button variant="outline" className="rounded-full" />}>
                          <Code2 size={16} className="mr-2" /> Code
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-3xl w-[90vw] p-0 overflow-hidden bg-card border-border/50 rounded-[24px]">
                          <DialogHeader className="p-6 pb-4 border-b border-border/50">
                            <DialogTitle className="text-xl font-bold flex items-center gap-2">
                              <Code2 className="text-primary" size={24} />
                              Code: {solve.title}
                            </DialogTitle>
                          </DialogHeader>
                          <div className="bg-[#1e1e1e] overflow-auto max-h-[60vh] relative">
                            <SyntaxHighlighter
                              language="javascript"
                              style={vscDarkPlus}
                              customStyle={{ margin: 0, padding: '24px', fontSize: '14px', borderRadius: '0', background: 'transparent' }}
                            >
                              {solve.code}
                            </SyntaxHighlighter>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                    <a href={solve.url} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", className: "rounded-full" })}>
                      <LinkIcon size={16} className="mr-2" /> View Problem
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function StatCard({ title, value, icon, highlight }: { title: string, value: number, icon: React.ReactNode, highlight?: boolean }) {
  return (
    <div className={`p-6 rounded-3xl border ${highlight ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border/50'} flex flex-col justify-between min-h-[160px] shadow-sm`}>
      <div className={`flex items-center gap-2 ${highlight ? 'opacity-80' : 'text-muted-foreground'}`}>
        {icon}
        <span className="font-medium text-sm">{title}</span>
      </div>
      <span className="text-6xl font-black tracking-tighter mt-4">{value}</span>
    </div>
  );
}

function ReviewCard({ solve, onMark }: { solve: Solve, onMark: () => void }) {
  return (
    <div className="bg-card border border-border/50 p-6 rounded-3xl flex flex-col h-full shadow-sm hover:shadow-md transition-all">
      <div className="flex-1 mb-6">
        <h3 className="font-bold text-xl mb-2 line-clamp-2">{solve.title}</h3>
        {solve.topics && solve.topics.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {solve.topics.map(t => (
              <span key={t} className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-muted rounded-md text-muted-foreground">{t}</span>
            ))}
          </div>
        )}
        {solve.note && (
          <p className="text-sm text-muted-foreground line-clamp-3 bg-muted/50 p-3 rounded-2xl italic">
            &quot;{solve.note}&quot;
          </p>
        )}
      </div>
      <div className="flex gap-3 mt-auto">
        <Button onClick={onMark} className="flex-1 rounded-full font-bold">
          Mark Reviewed
        </Button>
        {solve.code && (
          <Dialog>
            <DialogTrigger render={<Button variant="outline" size="icon" className="rounded-full shrink-0" />}>
              <Code2 size={18} />
            </DialogTrigger>
            <DialogContent className="sm:max-w-3xl w-[90vw] p-0 overflow-hidden bg-card border-border/50 rounded-[24px]">
              <DialogHeader className="p-6 pb-4 border-b border-border/50">
                <DialogTitle className="text-xl font-bold flex items-center gap-2">
                  <Code2 className="text-primary" size={24} />
                  Code: {solve.title}
                </DialogTitle>
              </DialogHeader>
              <div className="bg-[#1e1e1e] overflow-auto max-h-[60vh] relative">
                <SyntaxHighlighter
                  language="javascript"
                  style={vscDarkPlus}
                  customStyle={{ margin: 0, padding: '24px', fontSize: '14px', borderRadius: '0', background: 'transparent' }}
                >
                  {solve.code}
                </SyntaxHighlighter>
              </div>
            </DialogContent>
          </Dialog>
        )}
        <a href={solve.url} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", size: "icon", className: "rounded-full shrink-0" })}>
          <LinkIcon size={18} />
        </a>
      </div>
    </div>
  );
}

function ActivityHeatmap({ solves }: { solves: Solve[] }) {
  const solvesByDate = solves.reduce((acc, solve) => {
    const dateStr = format(new Date(solve.solvedAt), 'yyyy-MM-dd');
    acc[dateStr] = (acc[dateStr] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const today = new Date();
  const days = Array.from({ length: 91 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (90 - i));
    return d;
  });

  const columnsData: Date[][] = [];
  let currentColumn: Date[] = [];
  let currentMonth = days[0]?.getMonth();

  for (const day of days) {
    if (day.getMonth() !== currentMonth || currentColumn.length === 7) {
      if (currentColumn.length > 0) {
        columnsData.push(currentColumn);
      }
      currentColumn = [];
      currentMonth = day.getMonth();
    }
    currentColumn.push(day);
  }
  if (currentColumn.length > 0) {
    columnsData.push(currentColumn);
  }

  return (
    <div className="bg-card border border-border/50 rounded-3xl p-6 shadow-sm col-span-1 md:col-span-2 flex flex-col justify-between min-h-[160px]">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Activity size={18} />
          <span className="font-medium text-sm">Activity Heatmap</span>
        </div>
        <span className="text-xs font-semibold text-muted-foreground">Last 90 days</span>
      </div>
      
      <div className="flex flex-col w-full mt-4">
        {/* Grid Area */}
        <div className="flex flex-col relative">
          {/* Months */}
          <div className="flex gap-[4px] absolute -top-5 left-0 right-0">
            {columnsData.map((col, i) => {
              const firstDay = col[0];
              const isNewMonth = i !== 0 && firstDay.getMonth() !== columnsData[i - 1][0].getMonth();
              const showLabel = i === 0 || isNewMonth;
              return (
                <div key={i} className={`w-[12px] relative flex-shrink-0 ${isNewMonth ? 'ml-3' : ''}`}>
                  {showLabel && (
                    <span className="absolute left-0 text-[10px] text-muted-foreground font-medium select-none z-10">
                      {format(firstDay, 'MMM')}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          
          {/* Squares */}
          <div className="flex gap-[4px] mt-1">
             {columnsData.map((col, i) => {
                const firstDay = col[0];
                const isNewMonth = i !== 0 && firstDay.getMonth() !== columnsData[i - 1][0].getMonth();
                return (
                  <div key={i} className={`flex flex-col gap-[4px] flex-shrink-0 ${isNewMonth ? 'ml-3' : ''}`}>
                    {col.map((date, j) => {
                      const dateStr = format(date, 'yyyy-MM-dd');
                      const count = solvesByDate[dateStr] || 0;
                      let bgColor = "bg-muted/30";
                      if (count === 1) bgColor = "bg-primary/40";
                      if (count === 2) bgColor = "bg-primary/80";
                      if (count >= 3) bgColor = "bg-primary";
                      
                      return (
                        <div 
                          key={j} 
                          className={`w-[12px] h-[12px] rounded-[3px] ${bgColor} hover:ring-2 hover:ring-primary/50 transition-all cursor-pointer`} 
                          title={`${count} solves on ${format(date, 'MMM d, yyyy')}`}
                        />
                      );
                    })}
                  </div>
                );
             })}
          </div>
        </div>
        
        {/* Legend */}
        <div className="flex items-center justify-end gap-2 text-[10px] font-medium text-muted-foreground mt-4 select-none">
           <span>Less</span>
           <div className="flex gap-[4px]">
              <div className="w-[12px] h-[12px] rounded-[3px] bg-muted/30" />
              <div className="w-[12px] h-[12px] rounded-[3px] bg-primary/40" />
              <div className="w-[12px] h-[12px] rounded-[3px] bg-primary/80" />
              <div className="w-[12px] h-[12px] rounded-[3px] bg-primary" />
           </div>
           <span>More</span>
        </div>
      </div>
    </div>
  );
}
