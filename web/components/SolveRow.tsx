import { format } from "date-fns";
import { Solve } from "@prisma/client";
import { ExternalLink } from "lucide-react";

interface SolveRowProps {
  solve: Solve;
}

export function SolveRow({ solve }: SolveRowProps) {
  return (
    <div className="bg-canvas text-ink px-6 py-4 rounded-[24px] flex items-center justify-between">
      <div className="flex-1">
        <a 
          href={solve.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-body-md font-semibold hover:underline flex items-center gap-2"
        >
          {solve.title} <ExternalLink size={16} className="text-mute" />
        </a>
        {solve.note && (
          <p className="text-body-sm text-body mt-1 line-clamp-1">{solve.note}</p>
        )}
      </div>
      <div className="text-body-sm text-mute whitespace-nowrap pl-4">
        {format(new Date(solve.solvedAt), "MMM d, yyyy")}
      </div>
    </div>
  );
}
