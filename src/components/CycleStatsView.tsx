"use client";

import { useState } from "react";
import type { CycleStats } from "@/lib/cycle-stats";

export default function CycleStatsView({ stats }: { stats: CycleStats[] }) {
  const [selected, setSelected] = useState(stats[0]?.cycleNumber ?? 1);
  const current = stats.find((s) => s.cycleNumber === selected);

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 w-full max-w-md">
      <select
        value={selected}
        onChange={(e) => setSelected(Number(e.target.value))}
        className="rounded-xl border-2 border-primary/20 px-4 py-2 mb-6 font-heading text-primary"
      >
        {stats.map((s) => (
          <option key={s.cycleNumber} value={s.cycleNumber}>Cycle {s.cycleNumber}</option>
        ))}
      </select>

      {current && (
        <div className="flex flex-col gap-4">
          <div>
            <div className="flex justify-between text-sm text-oxford mb-1">
              <span>Lessons completed</span>
              <span>{current.completedLessons} / {current.totalLessons}</span>
            </div>
            <div className="w-full h-3 bg-oxford/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${current.completionPercent}%` }}
              />
            </div>
          </div>

          <div className="flex justify-between text-sm text-oxford">
            <span>Average score</span>
            <span className="font-semibold">
              {current.averageScore !== null ? `${current.averageScore}%` : "—"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}