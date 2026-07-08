"use client";

import { useState } from "react";
import Link from "next/link";
import { deleteLessonAction } from "@/app/admin/(protected)/learning-journey/actions";

export default function LessonActionsMenu({ lessonId, groupId }: { lessonId: string; groupId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="text-oxford/50 hover:text-oxford px-2" aria-label="Lesson actions">
        ⋮
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-32 bg-white rounded-xl shadow-lg z-10 overflow-hidden">
          <Link
            href={`/admin/learning-journey/${groupId}/lesson/${lessonId}/edit`}
            className="block px-4 py-2 text-sm text-oxford hover:bg-primary/10"
          >
            Edit
          </Link>
          <form action={deleteLessonAction}>
            <input type="hidden" name="lessonId" value={lessonId} />
            <input type="hidden" name="groupId" value={groupId} />
            <button type="submit" className="w-full text-left px-4 py-2 text-sm text-accent hover:bg-accent/10">
              Delete
            </button>
          </form>
        </div>
      )}
    </div>
  );
}