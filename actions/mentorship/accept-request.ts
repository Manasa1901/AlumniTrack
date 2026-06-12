"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function acceptRequest(requestId: string) {
  await prisma.mentorshipRequest.update({
    where: { id: requestId },
    data: { status: "ACCEPTED" },
  });
  revalidatePath("/alumni/mentorship");
}
