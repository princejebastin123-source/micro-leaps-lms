"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createAdminClient } from "@/lib/supabase-admin";

export async function createStudent(studentId: string, name: string, groupId: string, password: string) {
  const admin = createAdminClient();
  const email = `${studentId.toLowerCase()}@students.microleaps.internal`;

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (error || !data.user) {
    return { success: false, studentId, message: error?.message ?? "Unknown error" };
  }

  await prisma.student.create({
    data: { studentId, name, groupId, authUserId: data.user.id },
  });

  return { success: true, studentId, message: "Created" };
}

export async function createStudentAction(formData: FormData) {
  const studentId = formData.get("studentId") as string;
  const name = formData.get("name") as string;
  const groupId = formData.get("groupId") as string;
  const password = formData.get("password") as string;

  const result = await createStudent(studentId, name, groupId, password);
  if (!result.success) {
    throw new Error(result.message);
  }

  redirect("/admin/students");
}

export async function bulkCreateStudentsAction(formData: FormData) {
  const csvText = formData.get("csvText") as string;
  const rows = csvText
    .split("\n")
    .map((r) => r.trim())
    .filter(Boolean);

  const results: { studentId: string; success: boolean; message: string }[] = [];

  for (const row of rows) {
    const [studentId, name, groupName, password] = row.split(",").map((c) => c.trim());
    if (!studentId || !name || !groupName || !password) {
      results.push({ studentId: studentId || "(blank)", success: false, message: "Missing a column" });
      continue;
    }

    const group = await prisma.group.findUnique({ where: { name: groupName } });
    if (!group) {
      results.push({ studentId, success: false, message: `Unknown group "${groupName}"` });
      continue;
    }

    const result = await createStudent(studentId, name, group.id, password);
    results.push({ studentId, success: result.success, message: result.message });
  }

  revalidatePath("/admin/students");
  return results;
}

export async function updateStudentAction(formData: FormData) {
  const id = formData.get("id") as string;
  const studentId = formData.get("studentId") as string;
  const name = formData.get("name") as string;
  const groupId = formData.get("groupId") as string;
  const newPassword = formData.get("password") as string;

  const existing = await prisma.student.findUnique({ where: { id } });
  if (!existing) throw new Error("Student not found");

  const admin = createAdminClient();

  if (studentId.toLowerCase() !== existing.studentId.toLowerCase()) {
    const newEmail = `${studentId.toLowerCase()}@students.microleaps.internal`;
    const updatePayload: { email: string; password?: string } = { email: newEmail };
    if (newPassword) updatePayload.password = newPassword;
    const { error } = await admin.auth.admin.updateUserById(existing.authUserId, updatePayload);
    if (error) throw new Error(error.message);
  } else if (newPassword) {
    const { error } = await admin.auth.admin.updateUserById(existing.authUserId, { password: newPassword });
    if (error) throw new Error(error.message);
  }

  await prisma.student.update({ where: { id }, data: { studentId, name, groupId } });
  revalidatePath("/admin/students");
}

export async function deleteStudentAction(formData: FormData) {
  const id = formData.get("id") as string;
  const authUserId = formData.get("authUserId") as string;

  await prisma.assessmentAttempt.deleteMany({ where: { studentId: id } });
  await prisma.studentLessonProgress.deleteMany({ where: { studentId: id } });

  const admin = createAdminClient();
  await admin.auth.admin.deleteUser(authUserId);
  await prisma.student.delete({ where: { id } });

  revalidatePath("/admin/students");
}

export async function bulkDeleteStudentsAction(studentIds: string[]) {
  const students = await prisma.student.findMany({ where: { id: { in: studentIds } } });

  await prisma.assessmentAttempt.deleteMany({ where: { studentId: { in: studentIds } } });
  await prisma.studentLessonProgress.deleteMany({ where: { studentId: { in: studentIds } } });

  const admin = createAdminClient();
  for (const s of students) {
    await admin.auth.admin.deleteUser(s.authUserId);
  }
  await prisma.student.deleteMany({ where: { id: { in: studentIds } } });
  revalidatePath("/admin/students");
}

export async function bulkAssignGroupAction(studentIds: string[], groupId: string) {
  await prisma.student.updateMany({ where: { id: { in: studentIds } }, data: { groupId } });
  revalidatePath("/admin/students");
}