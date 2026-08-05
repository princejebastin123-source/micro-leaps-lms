"use client";

import { useState } from "react";

type LessonView =
  | { id: string; title: string; status: "locked" }
  | {
      id: string;
      title: string;
      status: "unlocked" | "completed";
      description: string | null;
      masteryGoalPct: number;
      videoUrl: string | null;
      iDoUrl: string | null;
      weDoUrl: string | null;
      youDoUrl: string | null;
      bestScore: number | null;
    };

interface SubjectData {
  subjectName: string;
  lessons: LessonView[];
}

export default function RoadmapCycle({ cycleNumber }: { cycleNumber: number }) {
  const [subjects, setSubjects] = useState<SubjectData[] | null>(null);
  const [loading, setLoading] = useState(false);

  async function loadSubjects() {
    const res = await fetch(`/api/roadmap/${cycleNumber}`);
    const data = await res.json();
    setSubjects(data.subjects);
  }

  async function handleToggle(e: React.SyntheticEvent<HTMLDetailsElement>) {
    if (e.currentTarget.open && subjects === null && !loading) {
      setLoading(true);
      await loadSubjects();
      setLoading(false);
    }
  }

  async function handleEngage(lessonId: string) {
    await fetch(`/api/lessons/${lessonId}/engage`, { method: "POST" });
    await loadSubjects();
  }

  return (
    <details className="bg-white rounded-2xl shadow-md group" onToggle={handleToggle}>
      <summary className="cursor-pointer list-none marker:hidden font-heading text-xl text-oxford p-4 flex justify-between items-center">
        Cycle {cycleNumber}
        <span className="transition-transform group-open:rotate-90 text-primary">›</span>
      </summary>

      <div className="px-4 pb-4 flex flex-col gap-3">
        {loading && <p className="text-oxford/40 text-sm">Loading...</p>}

        {subjects && subjects.length === 0 && (
          <p className="text-oxford/50 text-sm">No content yet</p>
        )}

        {subjects && subjects.map((subject) => (
          <details key={subject.subjectName} className="bg-ivory rounded-xl group/subject">
            <summary className="cursor-pointer list-none marker:hidden font-heading text-primary p-3 flex justify-between items-center">
              {subject.subjectName}
              <span className="transition-transform group-open/subject:rotate-90">›</span>
            </summary>

            <div className="px-3 pb-3 flex flex-col gap-4">
              {subject.lessons.map((lesson) => {
                const displayStatus =
                  lesson.status === "locked" ? "Locked" :
                  lesson.status === "completed" ? "Completed" :
                  lesson.bestScore !== null ? "Try again" : "Open";

                const triggerField =
                  lesson.status !== "unlocked" || lesson.youDoUrl
                    ? null
                    : lesson.videoUrl
                    ? "video"
                    : lesson.weDoUrl
                    ? "weDo"
                    : lesson.iDoUrl
                    ? "iDo"
                    : null;

                return (
                  <div key={lesson.id} className="bg-white rounded-2xl p-4">
                    <p className="font-heading text-oxford mb-1">{lesson.title}</p>
                    {lesson.status !== "locked" && lesson.description && (
                      <p className="text-oxford/60 text-sm mb-3">{lesson.description}</p>
                    )}

                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border border-oxford/10 rounded-xl overflow-hidden table-fixed">
                        <thead>
                          <tr className="text-left text-oxford/50 text-xs bg-ivory">
                            <th className="px-3 py-2 border-b border-oxford/10 w-1/6">Video</th>
                            <th className="px-3 py-2 border-b border-oxford/10 w-1/6">I Do</th>
                            <th className="px-3 py-2 border-b border-oxford/10 w-1/6">We Do</th>
                            <th className="px-3 py-2 border-b border-oxford/10 w-1/6">Exit Slip</th>
                            <th className="px-3 py-2 border-b border-oxford/10 w-1/6">Status</th>
                            <th className="px-3 py-2 border-b border-oxford/10 w-1/6">Score</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="px-3 py-3 border-r border-oxford/5">
                              {lesson.status !== "locked" && lesson.videoUrl ? (
                                <a href={lesson.videoUrl}
                                  target="_blank"
                                  onClick={() => triggerField === "video" && handleEngage(lesson.id)}
                                  className="underline text-primary"
                                >
                                  Click here
                                </a>
                              ) : "—"}
                            </td>
                            <td className="px-3 py-3 border-r border-oxford/5">
                              {lesson.status !== "locked" && lesson.iDoUrl ? (
                                <a href={lesson.iDoUrl}
                                  target="_blank"
                                  onClick={() => triggerField === "iDo" && handleEngage(lesson.id)}
                                  className="underline text-primary"
                                >
                                  Click here
                                </a>
                              ) : "—"}
                            </td>
                            <td className="px-3 py-3 border-r border-oxford/5">
                              {lesson.status !== "locked" && lesson.weDoUrl ? (
                                <a href={lesson.weDoUrl}
                                  target="_blank"
                                  onClick={() => triggerField === "weDo" && handleEngage(lesson.id)}
                                  className="underline text-primary"
                                >
                                  Click here
                                </a>
                              ) : "—"}
                            </td>
                            <td className="px-3 py-3 border-r border-oxford/5">
                              {lesson.status !== "locked" && lesson.youDoUrl ? (
                                <a href={lesson.youDoUrl} target="_blank" className="underline text-primary">Click here</a>
                              ) : "—"}
                            </td>
                            <td className="px-3 py-3 border-r border-oxford/5 font-semibold">
                              <span className={
                                displayStatus === "Completed" ? "text-jellyfish" :
                                displayStatus === "Try again" ? "text-accent" :
                                displayStatus === "Locked" ? "text-oxford/40" : "text-primary"
                              }>
                                {displayStatus}
                              </span>
                            </td>
                            <td className="px-3 py-3">
                              {lesson.status !== "locked" && lesson.bestScore !== null ? `${Math.round(lesson.bestScore)}%` : "—"}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          </details>
        ))}
      </div>
    </details>
  );
}