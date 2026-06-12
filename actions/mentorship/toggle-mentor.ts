"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function toggleMentor(alumniId: string, current: boolean) {
  await prisma.alumni.update({
    where: { id: alumniId },
    data: { isMentor: !current },
  });
  revalidatePath("/alumni/mentorship");
  revalidatePath("/alumni");
}
