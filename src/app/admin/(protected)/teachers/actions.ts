"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { createAdminClient } from "@/lib/supabase-admin";

export async function createTeacherAction(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const isAdmin = formData.get("isAdmin") === "on";
  const groupIds = formData.getAll("groupIds") as string[];

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw new Error(error?.message ?? "Failed to create login");

  const teacher = await prisma.teacher.create({
    data: { name, email, authUserId: data.user.id, isAdmin },
  });

  await prisma.teacherGroup.createMany({
    data: groupIds.map((groupId) => ({ teacherId: teacher.id, groupId })),
  });

  revalidatePath("/admin/teachers");
}

export async function deleteTeacherAction(formData: FormData) {
  const id = formData.get("id") as string;
  const authUserId = formData.get("authUserId") as string;

  const admin = createAdminClient();
  await admin.auth.admin.deleteUser(authUserId);
  await prisma.teacher.delete({ where: { id } });

  revalidatePath("/admin/teachers");
}