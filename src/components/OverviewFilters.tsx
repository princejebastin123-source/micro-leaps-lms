"use client";

import { useRouter, usePathname } from "next/navigation";

interface Option {
  id: string;
  label: string;
}

export default function OverviewFilters({
  groups,
  cycles,
  subjects,
  selectedGroupId,
  selectedCycle,
  selectedSubjectId,
}: {
  groups: Option[];
  cycles: number[];
  subjects: Option[];
  selectedGroupId: string;
  selectedCycle: number;
  selectedSubjectId: string;
}) {
  const router = useRouter();
  const pathname = usePathname();

  function update(groupId: string, cycle: number, subjectId: string) {
    router.push(`${pathname}?groupId=${groupId}&cycle=${cycle}&subjectId=${subjectId}`);
  }

  return (
    <div className="flex gap-4 mb-6">
      {groups.length > 1 && (
        <select
          value={selectedGroupId}
          onChange={(e) => update(e.target.value, selectedCycle, selectedSubjectId)}
          className="rounded-xl border-2 border-primary/20 px-4 py-2 font-heading text-primary"
        >
          {groups.map((g) => (
            <option key={g.id} value={g.id}>{g.label}</option>
          ))}
        </select>
      )}

      <select
        value={selectedCycle}
        onChange={(e) => update(selectedGroupId, Number(e.target.value), "")}
        className="rounded-xl border-2 border-primary/20 px-4 py-2 font-heading text-primary"
      >
        {cycles.map((c) => (
          <option key={c} value={c}>Cycle {c}</option>
        ))}
      </select>

      {subjects.length > 0 && (
        <select
          value={selectedSubjectId}
          onChange={(e) => update(selectedGroupId, selectedCycle, e.target.value)}
          className="rounded-xl border-2 border-primary/20 px-4 py-2 font-heading text-primary"
        >
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
      )}
    </div>
  );
}