"use server";

import { prisma } from "@/lib/prisma";

export async function getAllAlumni() {
  return prisma.alumni.findMany({
    include: {
      user: true,
      skills: { include: { skill: true } },
    },
    orderBy: { experience: "desc" },
  });
}
