"use client";

import { Solve } from "@prisma/client";
import { format, subDays, startOfDay, isSameDay } from "date-fns";
import { useState } from "react";

interface HeatmapProps {
  solves: Solve[];
}

export function Heatmap({ solves }: HeatmapProps) {
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);

  // Generate last 180 days
  const days = Array.from({ length: 180 }, (_, i) => startOfDay(subDays(new Date(), 179 - i)));

  const solveCounts = days.map((day) => {
    const daySolves = solves.filter(s => isSameDay(new Date(s.solvedAt), day));
    return { day, count: daySolves.length, solves: daySolves };
  });

  const selectedDayData = selectedDay 
    ? solveCounts.find(s => isSameDay(s.day, selectedDay)) 
    : null;

  return (
    <div className="bg-canvas text-ink px-6 py-6 rounded-[24px]">
      <h3 className="text-display-xs mb-4">Activity</h3>
      <div className="flex flex-wrap gap-1 max-w-[800px]">
        {solveCounts.map((data, i) => {
          let bgClass = "bg-canvas-soft";
          if (data.count === 1) bgClass = "bg-primary-pale";
          if (data.count >= 2) bgClass = "bg-primary";

          return (
            <button
              key={i}
              title={`${data.count} solves on ${format(data.day, "MMM d, yyyy")}`}
              onClick={() => setSelectedDay(data.day)}
              className={`w-[14px] h-[14px] rounded-sm ${bgClass} hover:ring-2 hover:ring-ink transition-all`}
            />
          );
        })}
      </div>

      {selectedDay && selectedDayData && selectedDayData.count > 0 && (
        <div className="mt-6 border-t border-canvas-soft pt-4">
          <h4 className="text-body-md-strong mb-2">Solves on {format(selectedDay, "MMM d, yyyy")}</h4>
          <ul className="space-y-2">
            {selectedDayData.solves.map(solve => (
              <li key={solve.id} className="text-body-sm">
                <a href={solve.url} target="_blank" rel="noopener noreferrer" className="hover:underline font-semibold text-primary-deep">
                  {solve.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
