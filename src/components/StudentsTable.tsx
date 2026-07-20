"use client";

import { useState, useTransition } from "react";
import EditStudentModal from "@/components/EditStudentModal";
import { bulkDeleteStudentsAction, bulkAssignGroupAction } from "@/app/admin/(protected)/students/actions";

interface StudentRow {
  id: string;
  studentId: string;
  name: string;
  groupId: string;
  authUserId: string;
  group: { name: string };
}

interface GroupOption {
  id: string;
  name: string;
}

export default function StudentsTable({ students, groups }: { students: StudentRow[]; groups: GroupOption[] }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [assignGroupId, setAssignGroupId] = useState(groups[0]?.id ?? "");
  const [isPending, startTransition] = useTransition();

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function handleBulkDelete() {
    if (!confirm(`Delete ${selected.size} student(s)? This cannot be undone.`)) return;
    startTransition(async () => {
      await bulkDeleteStudentsAction([...selected]);
      setSelected(new Set());
    });
  }

  function handleBulkAssign() {
    startTransition(async () => {
      await bulkAssignGroupAction([...selected], assignGroupId);
      setSelected(new Set());
    });
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-heading text-oxford">All students ({students.length})</h2>

        {selected.size > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-xs text-oxford/60">{selected.size} selected</span>
            <select
              value={assignGroupId}
              onChange={(e) => setAssignGroupId(e.target.value)}
              className="rounded-full border-2 border-primary/20 px-3 py-1 text-xs"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
            <button onClick={handleBulkAssign} disabled={isPending} className="text-xs rounded-full bg-primary text-white px-4 py-1.5 disabled:opacity-60">
              Assign
            </button>
            <button onClick={handleBulkDelete} disabled={isPending} className="text-xs rounded-full bg-accent text-white px-4 py-1.5 disabled:opacity-60">
              Delete
            </button>
          </div>
        )}
      </div>

      <ul className="flex flex-col gap-2">
        {students.map((s) => (
          <li key={s.id} className="flex justify-between items-center text-sm border-b border-oxford/5 py-2">
            <div className="flex items-center gap-3">
              <input type="checkbox" checked={selected.has(s.id)} onChange={() => toggle(s.id)} />
              <span className="text-oxford">{s.studentId} — {s.name}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-oxford/50">{s.group.name}</span>
              <EditStudentModal
                student={{ id: s.id, studentId: s.studentId, name: s.name, groupId: s.groupId, authUserId: s.authUserId }}
                groups={groups}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}