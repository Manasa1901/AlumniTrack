"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getAlumniProfile(alumniId: string) {
  return prisma.alumni.findUnique({
    where: { id: alumniId },
    include: {
      user: true,
      skills: { include: { skill: true } },
      electives: { include: { elective: true } },
    },
  });
}

export async function updateAlumniProfile(
  alumniId: string,
  data: { company: string; jobRole: string; experience: number }
) {
  await prisma.alumni.update({ where: { id: alumniId }, data });
  revalidatePath("/alumni/profile");
}

export async function getMentorshipRequests(alumniId: string) {
  return prisma.mentorshipRequest.findMany({
    where: { alumniId },
    include: { student: { include: { user: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function updateMentorshipStatus(
  requestId: string,
  status: "ACCEPTED" | "REJECTED"
) {
  await prisma.mentorshipRequest.update({ where: { id: requestId }, data: { status } });
  revalidatePath("/alumni/mentorship");
}

export async function getAlumniElectives(alumniId: string) {
  const alumni = await prisma.alumni.findUnique({
    where: { id: alumniId },
    include: { electives: { include: { elective: true } } },
  });
  return alumni?.electives ?? [];
}

export async function getAllElectives() {
  return prisma.elective.findMany({ orderBy: { name: "asc" } });
}

export async function addAlumniElective(alumniId: string, electiveId: string) {
  await prisma.alumniElective.upsert({
    where: { alumniId_electiveId: { alumniId, electiveId } },
    update: {},
    create: { alumniId, electiveId },
  });
  revalidatePath("/alumni/electives");
}

export async function removeAlumniElective(alumniId: string, electiveId: string) {
  await prisma.alumniElective.delete({
    where: { alumniId_electiveId: { alumniId, electiveId } },
  });
  revalidatePath("/alumni/electives");
}

export async function getAllSkills() {
  return prisma.skill.findMany({ orderBy: { name: "asc" } });
}

export async function addAlumniSkill(alumniId: string, skillId: string) {
  await prisma.alumniSkill.upsert({
    where: { alumniId_skillId: { alumniId, skillId } },
    update: {},
    create: { alumniId, skillId },
  });
  revalidatePath("/alumni/profile");
}

export async function removeAlumniSkill(alumniId: string, skillId: string) {
  await prisma.alumniSkill.delete({
    where: { alumniId_skillId: { alumniId, skillId } },
  });
  revalidatePath("/alumni/profile");
}
