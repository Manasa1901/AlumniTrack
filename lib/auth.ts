import { cookies } from "next/headers";
import { verifyToken } from "./jwt";
import { prisma } from "./prisma";
import { redirect } from "next/navigation";

interface JWTPayload {
  id: string;
  role: string;
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;

  try {
    const payload = verifyToken(token) as JWTPayload;
    const user = await prisma.user.findUnique({ where: { id: payload.id } });
    return user;
  } catch {
    return null;
  }
}

export async function requireStudent() {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") redirect("/login");

  let student = await prisma.student.findUnique({
    where: { userId: user.id },
    include: { user: true, skills: { include: { skill: true } } },
  });

  // Auto-create student record if missing (for users registered before this fix)
  if (!student) {
    student = await prisma.student.create({
      data: { userId: user.id, department: "Not Set", year: 1, readinessScore: 0 },
      include: { user: true, skills: { include: { skill: true } } },
    });
  }

  return student;
}

export async function requireAlumni() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ALUMNI") redirect("/login");

  let alumni = await prisma.alumni.findUnique({
    where: { userId: user.id },
    include: {
      user: true,
      skills: { include: { skill: true } },
      electives: { include: { elective: true } },
    },
  });

  // Auto-create alumni record if missing (for users registered before this fix)
  if (!alumni) {
    alumni = await prisma.alumni.create({
      data: { userId: user.id, company: "Not Set", jobRole: "Not Set", experience: 0 },
      include: {
        user: true,
        skills: { include: { skill: true } },
        electives: { include: { elective: true } },
      },
    });
  }

  return alumni;
}

export async function requireOfficer() {
  const user = await getCurrentUser();
  if (!user || user.role !== "OFFICER") redirect("/login");
  return user;
}
