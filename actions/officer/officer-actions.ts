"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getOfficerStats() {
  const [totalStudents, totalAlumni, totalJobs, students] = await Promise.all([
    prisma.student.count(),
    prisma.alumni.count(),
    prisma.jobPosting.count(),
    prisma.student.findMany({ select: { readinessScore: true } }),
  ]);

  const avg =
    students.length > 0
      ? Math.round(
          students.reduce((sum, s) => sum + (s.readinessScore ?? 0), 0) / students.length
        )
      : 0;

  return { totalStudents, totalAlumni, totalJobs, avgReadiness: avg };
}

export async function getAllStudents(search?: string, department?: string) {
  return prisma.student.findMany({
    where: {
      ...(department ? { department } : {}),
      ...(search
        ? { user: { name: { contains: search, mode: "insensitive" } } }
        : {}),
    },
    include: {
      user: true,
      skills: { include: { skill: true } },
    },
    orderBy: { user: { name: "asc" } },
  });
}

export async function getAllCompanies() {
  return prisma.company.findMany({ orderBy: { createdAt: "desc" } });
}

export async function addCompany(formData: FormData) {
  await prisma.company.create({
    data: {
      name: formData.get("name") as string,
      contactEmail: (formData.get("contactEmail") as string) || undefined,
      hiringStatus: "INVITED",
    },
  });
  revalidatePath("/officer/companies");
}

export async function updateCompanyStatus(id: string, hiringStatus: string) {
  await prisma.company.update({
    where: { id },
    data: { hiringStatus: hiringStatus as "INVITED" | "INTERVIEWING" | "HIRED" | "REJECTED" },
  });
  revalidatePath("/officer/companies");
}

export async function getAllJobs() {
  return prisma.jobPosting.findMany({
    include: { skills: { include: { skill: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function createJob(formData: FormData) {
  const skillNames = (formData.get("skills") as string)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const job = await prisma.jobPosting.create({
    data: {
      company: formData.get("company") as string,
      role: formData.get("role") as string,
      description: formData.get("description") as string,
    },
  });

  for (const name of skillNames) {
    const skill = await prisma.skill.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    await prisma.jobSkill.upsert({
      where: { jobId_skillId: { jobId: job.id, skillId: skill.id } },
      update: {},
      create: { jobId: job.id, skillId: skill.id },
    });
  }

  revalidatePath("/officer/jobs");
}

export async function deleteJob(id: string) {
  await prisma.jobSkill.deleteMany({ where: { jobId: id } });
  await prisma.matchScore.deleteMany({ where: { jobId: id } });
  await prisma.jobPosting.delete({ where: { id } });
  revalidatePath("/officer/jobs");
}

export async function getAnalyticsData() {
  const students = await prisma.student.findMany({
    select: { department: true, readinessScore: true },
  });

  const skills = await prisma.skill.findMany({
    include: { students: true },
  });

  const alumni = await prisma.alumni.findMany({ select: { company: true } });

  const deptMap: Record<string, { total: number; score: number }> = {};
  for (const s of students) {
    if (!deptMap[s.department]) deptMap[s.department] = { total: 0, score: 0 };
    deptMap[s.department].total += 1;
    deptMap[s.department].score += s.readinessScore ?? 0;
  }

  const departmentData = Object.entries(deptMap).map(([dept, v]) => ({
    department: dept,
    avgReadiness: Math.round(v.score / v.total),
    count: v.total,
  }));

  const topSkills = skills
    .map((s) => ({ name: s.name, count: s.students.length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const companyMap: Record<string, number> = {};
  for (const a of alumni) {
    companyMap[a.company] = (companyMap[a.company] ?? 0) + 1;
  }
  const companyData = Object.entries(companyMap).map(([name, value]) => ({ name, value }));

  const readinessBuckets = [
    { range: "0-20", count: 0 },
    { range: "21-40", count: 0 },
    { range: "41-60", count: 0 },
    { range: "61-80", count: 0 },
    { range: "81-100", count: 0 },
  ];
  for (const s of students) {
    const score = s.readinessScore ?? 0;
    if (score <= 20) readinessBuckets[0].count++;
    else if (score <= 40) readinessBuckets[1].count++;
    else if (score <= 60) readinessBuckets[2].count++;
    else if (score <= 80) readinessBuckets[3].count++;
    else readinessBuckets[4].count++;
  }

  return { departmentData, topSkills, companyData, readinessBuckets };
}
