"use server";

import { prisma } from "@/lib/prisma";

export async function getProfile(userId: string) {
  const student = await prisma.student.findUnique({
    where: {
      userId,
    },
    include: {
      user: true,
    },
  });

  return student;
}