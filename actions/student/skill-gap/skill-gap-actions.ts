"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function analyzeSkillGap(studentId: string, resumeText: string) {
  // Extract skills from resume text — keyword match with word-boundary awareness
  const allSkills = await prisma.skill.findMany();
  const lower = resumeText.toLowerCase();
  const detectedSkillIds: string[] = [];

  // Common aliases to broaden matching
  const aliases: Record<string, string[]> = {
    "JavaScript": ["javascript", "js", "es6", "es2015"],
    "TypeScript": ["typescript", "ts"],
    "Python": ["python", "python3", "py"],
    "React": ["react", "reactjs", "react.js"],
    "Next.js": ["next.js", "nextjs", "next js"],
    "Node.js": ["node.js", "nodejs", "node js"],
    "Vue.js": ["vue.js", "vuejs", "vue"],
    "PostgreSQL": ["postgresql", "postgres"],
    "MongoDB": ["mongodb", "mongo"],
    "REST API": ["rest api", "restful", "rest"],
    "CI/CD": ["ci/cd", "cicd", "continuous integration"],
    "Machine Learning": ["machine learning", "ml"],
    "Deep Learning": ["deep learning", "dl"],
    "AWS": ["aws", "amazon web services"],
    "Google Cloud": ["google cloud", "gcp"],
    "DSA": ["dsa", "data structures", "algorithms"],
    "OOP": ["oop", "object oriented", "object-oriented"],
    "UI/UX": ["ui/ux", "ui ux", "user interface", "user experience"],
    "Tailwind CSS": ["tailwind", "tailwindcss", "tailwind css"],
  };

  for (const skill of allSkills) {
    const terms = [
      skill.name.toLowerCase(),
      ...(aliases[skill.name] ?? []),
    ];
    const matched = terms.some((term) => {
      // Use word-boundary-like check: surrounded by non-alphanumeric or start/end
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i").test(lower);
    });
    if (matched) detectedSkillIds.push(skill.id);
  }

  // Upsert detected skills for student
  for (const skillId of detectedSkillIds) {
    await prisma.studentSkill.upsert({
      where: { studentId_skillId: { studentId, skillId } },
      update: {},
      create: { studentId, skillId },
    });
  }

  // Get all job postings
  const jobs = await prisma.jobPosting.findMany({
    include: { skills: { include: { skill: true } } },
  });

  const studentSkillIds = new Set(detectedSkillIds);

  // Compute match scores
  const results = jobs.map((job) => {
    const required = job.skills.map((s) => s.skill.name);
    const requiredIds = job.skills.map((s) => s.skillId);
    const matched = requiredIds.filter((id) => studentSkillIds.has(id));
    const missing = job.skills
      .filter((s) => !studentSkillIds.has(s.skillId))
      .map((s) => s.skill.name);
    const score = required.length > 0 ? Math.round((matched.length / required.length) * 100) : 0;
    return { job, score, missing, matched: matched.length, total: required.length };
  });

  // Overall readiness = avg of top 3 job scores
  const sorted = [...results].sort((a, b) => b.score - a.score);
  const top3 = sorted.slice(0, 3);
  const readinessScore =
    top3.length > 0 ? Math.round(top3.reduce((s, r) => s + r.score, 0) / top3.length) : 0;

  await prisma.student.update({
    where: { id: studentId },
    data: { readinessScore },
  });

  // Upsert match scores
  for (const r of results) {
    const existing = await prisma.matchScore.findFirst({
      where: { studentId, jobId: r.job.id },
    });
    if (existing) {
      await prisma.matchScore.update({
        where: { id: existing.id },
        data: { score: r.score },
      });
    } else {
      await prisma.matchScore.create({
        data: { studentId, jobId: r.job.id, score: r.score },
      });
    }
  }

  revalidatePath("/student/skill-gap");
  revalidatePath("/student");

  return { results: sorted, readinessScore, detectedSkills: detectedSkillIds.length };
}

export async function getSkillGapData(studentId: string) {
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: { skills: { include: { skill: true } }, matchScores: { include: { job: { include: { skills: { include: { skill: true } } } } } } },
  });
  return student;
}
