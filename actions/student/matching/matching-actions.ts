"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function runJobMatching(studentId: string) {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: { skills: true },
  });
  if (!student) return [];

  const studentSkillIds = new Set(student.skills.map((s) => s.skillId));

  const jobs = await prisma.jobPosting.findMany({
    include: { skills: { include: { skill: true } } },
  });

  const results = [];

  for (const job of jobs) {
    const requiredIds = job.skills.map((s) => s.skillId);
    const matched = requiredIds.filter((id) => studentSkillIds.has(id));
    const score =
      requiredIds.length > 0 ? Math.round((matched.length / requiredIds.length) * 100) : 0;

    const existing = await prisma.matchScore.findFirst({ where: { studentId, jobId: job.id } });
    if (existing) {
      await prisma.matchScore.update({ where: { id: existing.id }, data: { score } });
    } else {
      await prisma.matchScore.create({ data: { studentId, jobId: job.id, score } });
    }

    results.push({
      job,
      score,
      matchedSkills: matched.length,
      totalRequired: requiredIds.length,
      missingSkills: job.skills.filter((s) => !studentSkillIds.has(s.skillId)).map((s) => s.skill.name),
    });
  }

  revalidatePath("/student/jobs");
  return results.sort((a, b) => b.score - a.score);
}

export async function getMatchedJobs(studentId: string) {
  const scores = await prisma.matchScore.findMany({
    where: { studentId },
    include: { job: { include: { skills: { include: { skill: true } } } } },
    orderBy: { score: "desc" },
  });

  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: { skills: true },
  });

  const studentSkillIds = new Set(student?.skills.map((s) => s.skillId) ?? []);

  return scores.map((ms) => ({
    ...ms.job,
    score: ms.score,
    missingSkills: ms.job.skills
      .filter((s) => !studentSkillIds.has(s.skillId))
      .map((s) => s.skill.name),
  }));
}
