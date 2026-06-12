"use server";

import { prisma } from "@/lib/prisma";

export async function getMentors() {
  return prisma.alumni.findMany({
    where: { isMentor: true },
    include: {
      user: true,
      skills: { include: { skill: true } },
    },
    orderBy: { experience: "desc" },
  });
}
