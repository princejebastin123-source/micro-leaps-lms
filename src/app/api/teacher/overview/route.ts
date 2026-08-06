import { NextResponse } from "next/server";
import { getAuthenticatedTeacher } from "@/lib/auth-helpers";
import { getClassOverview, getCycleSubjects } from "@/lib/class-overview";

export async function GET(request: Request) {
  const teacher = await getAuthenticatedTeacher();
  if (!teacher) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const groupId = searchParams.get("groupId") ?? "";
  const cycle = Number(searchParams.get("cycle"));
  const subjectIdParam = searchParams.get("subjectId");

  const groupIds = teacher.groups.map((tg) => tg.groupId);
  if (!groupIds.includes(groupId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const cycleSubjects = await getCycleSubjects(groupId, cycle);
  const selectedSubjectId =
    subjectIdParam && cycleSubjects.some((s) => s.id === subjectIdParam)
      ? subjectIdParam
      : cycleSubjects[0]?.id ?? "";

  const { lessons, students } = selectedSubjectId
    ? await getClassOverview(groupId, cycle, selectedSubjectId)
    : { lessons: [], students: [] };

  return NextResponse.json({
    subjects: cycleSubjects.map((s) => ({ id: s.id, label: s.name })),
    selectedSubjectId,
    lessons,
    students,
  });
}