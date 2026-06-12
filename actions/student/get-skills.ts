"use server";

import { prisma } from "@/lib/prisma";

export async function getSkills(studentId: string) {
  const skills = await prisma.studentSkill.findMany({
    where: {
      studentId,
    },
  });

  return skills;
}