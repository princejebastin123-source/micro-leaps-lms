"use client";

import { useState } from "react";
import Link from "next/link";

interface Option { id: string; label: string }
interface Cell { lessonId: string; status: "locked" | "unlocked" | "completed"; bestScore: number | null }
interface Lesson { id: string; title: string; subjectName: string }
interface StudentRow { id: string; studentId: string; name: string; cells: Cell[] }

export default function ClassOverviewClient({
  groups,
  cycles,
  initialGroupId,
  initialCycle,
  initialSubjects,
  initialSelectedSubjectId,
  initialLessons,
  initialStudents,
}: {
  groups: Option[];
  cycles: number[];
  initialGroupId: string;
  initialCycle: number;
  initialSubjects: Option[];
  initialSelectedSubjectId: string;
  initialLessons: Lesson[];
  initialStudents: StudentRow[];
}) {
  const [groupId, setGroupId] = useState(initialGroupId);
  const [cycle, setCycle] = useState(initialCycle);
  const [subjects, setSubjects] = useState(initialSubjects);
  const [subjectId, setSubjectId] = useState(initialSelectedSubjectId);
  const [lessons, setLessons] = useState(initialLessons);
  const [students, setStudents] = useState(initialStudents);
  const [loading, setLoading] = useState(false);

  async function refresh(newGroupId: string, newCycle: number, newSubjectId: string) {
    setLoading(true);
    const params = new URLSearchParams({ groupId: newGroupId, cycle: String(newCycle), subjectId: newSubjectId });
    const res = await fetch(`/api/teacher/overview?${params}`);
    const data = await res.json();
    setSubjects(data.subjects);
    setSubjectId(data.selectedSubjectId);
    setLessons(data.lessons);
    setStudents(data.students);
    setLoading(false);
  }

  function handleGroupChange(newGroupId: string) {
    setGroupId(newGroupId);
    refresh(newGroupId, cycle, "");
  }

  function handleCycleChange(newCycle: number) {
    setCycle(newCycle);
    refresh(groupId, newCycle, "");
  }

  function handleSubjectChange(newSubjectId: string) {
    setSubjectId(newSubjectId);
    refresh(groupId, cycle, newSubjectId);
  }

  return (
    <main>
      <h1 className="font-heading text-2xl text-primary mb-4">Class Overview</h1>

      <div className="flex gap-4 mb-6">
        {groups.length > 1 && (
          <select
            value={groupId}
            onChange={(e) => handleGroupChange(e.target.value)}
            className="rounded-xl border-2 border-primary/20 px-4 py-2 font-heading text-primary"
          >
            {groups.map((g) => (
              <option key={g.id} value={g.id}>{g.label}</option>
            ))}
          </select>
        )}

        <select
          value={cycle}
          onChange={(e) => handleCycleChange(Number(e.target.value))}
          className="rounded-xl border-2 border-primary/20 px-4 py-2 font-heading text-primary"
        >
          {cycles.map((c) => (
            <option key={c} value={c}>Cycle {c}</option>
          ))}
        </select>

        {subjects.length > 0 && (
          <select
            value={subjectId}
            onChange={(e) => handleSubjectChange(e.target.value)}
            className="rounded-xl border-2 border-primary/20 px-4 py-2 font-heading text-primary"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
      ) : subjects.length === 0 ? (
        <p className="text-oxford/60">No lessons in this cycle yet.</p>
      ) : (
        <div className="bg-white rounded-2xl shadow-md p-4 overflow-x-auto">
          <table className="text-sm border-collapse">
            <thead>
              <tr>
                <th className="sticky left-0 bg-white text-left px-3 py-2 text-oxford/50 text-xs">Student</th>
                {lessons.map((lesson) => {
                  const completedCount = students.filter((s) =>
                    s.cells.find((c) => c.lessonId === lesson.id)?.status === "completed"
                  ).length;
                  return (
                    <th key={lesson.id} className="px-2 py-2 text-oxford/50 text-xs font-normal w-16" title={lesson.title}>
                      <div className="truncate max-w-16">{lesson.title}</div>
                      <div className="text-oxford/30">{completedCount}/{students.length}</div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-t border-oxford/5">
                  <td className="sticky left-0 bg-white px-3 py-2 whitespace-nowrap">
                    <Link href={`/teacher/overview/${student.id}?cycle=${cycle}`} className="text-primary underline text-xs">
                      {student.studentId} — {student.name}
                    </Link>
                  </td>
                  {student.cells.map((cell) => {
                    const bg =
                      cell.status === "completed" ? "bg-jellyfish/40" :
                      cell.status === "unlocked" && cell.bestScore !== null ? "bg-accent/40" :
                      cell.status === "unlocked" ? "bg-primary/15" :
                      "bg-oxford/5";
                    return (
                      <td key={cell.lessonId} className={`px-2 py-2 text-center text-xs ${bg}`}>
                        {cell.bestScore !== null ? `${Math.round(cell.bestScore)}%` : "—"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex gap-4 mt-4 text-xs text-oxford/60">
        <span><span className="inline-block w-3 h-3 rounded bg-jellyfish/40 mr-1" />Completed</span>
        <span><span className="inline-block w-3 h-3 rounded bg-accent/40 mr-1" />Try again</span>
        <span><span className="inline-block w-3 h-3 rounded bg-primary/15 mr-1" />Open</span>
        <span><span className="inline-block w-3 h-3 rounded bg-oxford/5 mr-1" />Locked</span>
      </div>
    </main>
  );
}