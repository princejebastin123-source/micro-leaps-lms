"use client";

import { useRouter, usePathname } from "next/navigation";

interface Option {
  id: string;
  label: string;
}

export default function OverviewFilters({
  groups,
  cycles,
  selectedGroupId,
  selectedCycle,
}: {
  groups: Option[];
  cycles: number[];
  selectedGroupId: string;
  selectedCycle: number;
}) {
  const router = useRouter();
  const pathname = usePathname();

  function update(groupId: string, cycle: number) {
    router.push(`${pathname}?groupId=${groupId}&cycle=${cycle}`);
  }

  return (
    <div className="flex gap-4 mb-6">
      {groups.length > 1 && (
        <select
          value={selectedGroupId}
          onChange={(e) => update(e.target.value, selectedCycle)}
          className="rounded-xl border-2 border-primary/20 px-4 py-2 font-heading text-primary"
        >
          {groups.map((g) => (
            <option key={g.id} value={g.id}>{g.label}</option>
          ))}
        </select>
      )}

      <select
        value={selectedCycle}
        onChange={(e) => update(selectedGroupId, Number(e.target.value))}
        className="rounded-xl border-2 border-primary/20 px-4 py-2 font-heading text-primary"
      >
        {cycles.map((c) => (
          <option key={c} value={c}>Cycle {c}</option>
        ))}
      </select>
    </div>
  );
}