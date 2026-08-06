import { cache } from "react";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";

export const getAuthenticatedTeacher = cache(async () => {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  return prisma.teacher.findUnique({
    where: { authUserId: user.id },
    include: { groups: { include: { group: true } } },
  });
});

export const getAuthenticatedStudent = cache(async () => {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  return prisma.student.findUnique({
    where: { authUserId: user.id },
    include: { group: true },
  });
});