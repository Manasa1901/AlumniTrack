"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

export async function registerUser(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as "STUDENT" | "ALUMNI" | "OFFICER";

  if (!name || !email || !password || !role) {
    throw new Error("All fields are required");
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new Error("User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword, role },
  });

  if (role === "STUDENT") {
    await prisma.student.create({
      data: {
        userId: user.id,
        department: (formData.get("department") as string) || "Not Set",
        year: Number(formData.get("year")) || 1,
        cgpa: null,
        readinessScore: 0,
      },
    });
  }

  if (role === "ALUMNI") {
    await prisma.alumni.create({
      data: {
        userId: user.id,
        company: (formData.get("company") as string) || "Not Set",
        jobRole: (formData.get("jobRole") as string) || "Not Set",
        experience: Number(formData.get("experience")) || 0,
      },
    });
  }

  redirect("/login");
}
