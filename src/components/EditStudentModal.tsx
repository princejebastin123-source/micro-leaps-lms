"use client";

import { useState, useTransition } from "react";
import { updateStudentAction, deleteStudentAction } from "@/app/admin/(protected)/students/actions";

interface StudentRowData {
  id: string;
  studentId: string;
  name: string;
  groupId: string;
  authUserId: string;
}

interface GroupOption {
  id: string;
  name: string;
}

export default function EditStudentModal({ student, groups }: { student: StudentRowData; groups: GroupOption[] }) {
  const [open, setOpen] = useState(false);
  const [studentId, setStudentId] = useState(student.studentId);
  const [name, setName] = useState(student.name);
  const [groupId, setGroupId] = useState(student.groupId);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    setError("");
    const formData = new FormData();
    formData.set("id", student.id);
    formData.set("studentId", studentId);
    formData.set("name", name);
    formData.set("groupId", groupId);
    formData.set("password", password);

    startTransition(async () => {
      try {
        await updateStudentAction(formData);
        setOpen(false);
        setPassword("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    });
  }

  function handleDelete() {
    if (!confirm(`Delete ${student.name} (${student.studentId})? This cannot be undone.`)) return;
    const formData = new FormData();
    formData.set("id", student.id);
    formData.set("authUserId", student.authUserId);
    startTransition(async () => {
      await deleteStudentAction(formData);
    });
  }

  return (
    <>
      <div className="flex gap-3">
        <button onClick={() => setOpen(true)} className="text-primary text-xs underline">Edit</button>
        <button onClick={handleDelete} className="text-accent text-xs underline">Delete</button>
      </div>

      {open && (
        <div className="fixed inset-0 bg-oxford/40 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm flex flex-col gap-4">
            <h2 className="font-heading text-lg text-primary">Edit Student</h2>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-oxford/60">Student ID</label>
              <input value={studentId} onChange={(e) => setStudentId(e.target.value)} className="rounded-xl border-2 border-primary/20 px-3 py-2" />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-oxford/60">Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl border-2 border-primary/20 px-3 py-2" />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-oxford/60">Group</label>
              <select value={groupId} onChange={(e) => setGroupId(e.target.value)} className="rounded-xl border-2 border-primary/20 px-3 py-2">
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>{g.name}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs text-oxford/60">New Password (leave blank to keep current)</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="rounded-xl border-2 border-primary/20 px-3 py-2 w-full pr-16"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-primary"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && <p className="text-accent text-sm">{error}</p>}

            <div className="flex gap-3 mt-2">
              <button onClick={() => setOpen(false)} className="flex-1 rounded-full border-2 border-oxford/20 text-oxford font-heading py-2">
                Cancel
              </button>
              <button onClick={handleSave} disabled={isPending} className="flex-1 rounded-full bg-primary text-white font-heading py-2 disabled:opacity-60">
                {isPending ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}