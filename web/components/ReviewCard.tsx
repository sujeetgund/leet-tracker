"use client";

import { format } from "date-fns";
import { Solve } from "@prisma/client";
import { useState } from "react";
import { Check, ExternalLink } from "lucide-react";

interface ReviewCardProps {
  solve: Solve;
  onReviewed: (id: string) => void;
}

export function ReviewCard({ solve, onReviewed }: ReviewCardProps) {
  const [loading, setLoading] = useState(false);

  const handleReview = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/solves/${solve.id}/reviewed`, {
        method: "PATCH",
      });
      if (res.ok) {
        onReviewed(solve.id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-canvas text-ink px-6 py-5 rounded-[24px] flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <a 
          href={solve.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-body-md font-semibold hover:underline flex items-center gap-2"
        >
          {solve.title} <ExternalLink size={16} className="text-mute" />
        </a>
        <div className="text-body-sm text-mute mt-1">
          Solved on {format(new Date(solve.solvedAt), "MMM d, yyyy")}
        </div>
      </div>
      <button 
        onClick={handleReview}
        disabled={loading}
        className="bg-primary text-on-primary px-6 py-3 rounded-[24px] font-semibold flex items-center justify-center gap-2 hover:bg-primary-active transition-colors disabled:opacity-50"
      >
        <Check size={18} />
        Mark Reviewed
      </button>
    </div>
  );
}
