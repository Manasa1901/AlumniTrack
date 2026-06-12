"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function sendMentorshipRequest(
  studentId: string,
  alumniId: string,
  message?: string
) {
  // Prevent duplicate pending requests
  const existing = await prisma.mentorshipRequest.findFirst({
    where: { studentId, alumniId, status: "PENDING" },
  });
  if (existing) return { error: "Request already sent" };

  await prisma.mentorshipRequest.create({
    data: { studentId, alumniId, message: message || null },
  });

  revalidatePath("/student/mentorship");
}
