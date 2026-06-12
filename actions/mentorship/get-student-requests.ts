"use server";

import { prisma } from "@/lib/prisma";

export async function getStudentRequests(studentId: string) {
  return prisma.mentorshipRequest.findMany({
    where: { studentId },
    include: {
      alumni: {
        include: {
          user: true,
          skills: { include: { skill: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}
