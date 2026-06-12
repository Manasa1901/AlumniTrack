"use server";

import { prisma } from "@/lib/prisma";

export async function getAlumniRequests(alumniId: string) {
  return prisma.mentorshipRequest.findMany({
    where: { alumniId },
    include: {
      student: {
        include: { user: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}
