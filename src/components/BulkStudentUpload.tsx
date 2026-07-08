"use client";

import { useState } from "react";
import { bulkCreateStudentsAction } from "@/app/admin/(protected)/students/actions";

export default function BulkStudentUpload() {
  const [csvText, setCsvText] = useState("");
  const [results, setResults] = useState<{ studentId: string; success: boolean; message: string }[] | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    const formData = new FormData();
    formData.set("csvText", csvText);
    const res = await bulkCreateStudentsAction(formData);
    setResults(res);
    setLoading(false);
  }

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col gap-4">
      <h2 className="font-heading text-oxford">Bulk add students</h2>
      <p className="text-xs text-oxford/50">
        One student per line: StudentID,Name,GroupName,Password
      </p>
      <textarea
        value={csvText}
        onChange={(e) => setCsvText(e.target.value)}
        rows={6}
        placeholder="ML161,Aarav Sharma,Budding,TempPass123
ML162,Diya Kapoor,Seeding,TempPass123"
        className="rounded-xl border-2 border-primary/20 px-4 py-2 text-sm font-mono"
      />
      <button
        onClick={handleSubmit}
        disabled={loading || !csvText.trim()}
        className="rounded-full bg-primary text-white font-heading py-3 hover:bg-accent transition-colors disabled:opacity-60"
      >
        {loading ? "Uploading..." : "Upload"}
      </button>

      {results && (
        <ul className="text-xs flex flex-col gap-1 max-h-40 overflow-y-auto">
          {results.map((r, i) => (
            <li key={i} className={r.success ? "text-jellyfish" : "text-accent"}>
              {r.studentId}: {r.success ? "Created" : r.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}