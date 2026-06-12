import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const students = [
  {
    name: "Arjun Kumar",
    email: "arjun@student.com",
    department: "Computer Science",
    year: 4,
    cgpa: 8.7,
    readinessScore: 82,
    skills: ["React", "Node.js", "TypeScript", "PostgreSQL", "Git"],
  },
  {
    name: "Priya Sharma",
    email: "priya@student.com",
    department: "Computer Science",
    year: 3,
    cgpa: 9.1,
    readinessScore: 88,
    skills: ["Python", "Machine Learning", "Pandas", "NumPy", "Scikit-learn"],
  },
  {
    name: "Rahul Mehta",
    email: "rahul@student.com",
    department: "Information Technology",
    year: 4,
    cgpa: 7.8,
    readinessScore: 65,
    skills: ["Java", "Spring Boot", "MySQL", "REST API", "Git"],
  },
  {
    name: "Sneha Reddy",
    email: "sneha@student.com",
    department: "Electronics",
    year: 2,
    cgpa: 8.2,
    readinessScore: 45,
    skills: ["Python", "C", "Linux", "Bash"],
  },
  {
    name: "Karthik Nair",
    email: "karthik@student.com",
    department: "Computer Science",
    year: 4,
    cgpa: 8.9,
    readinessScore: 91,
    skills: ["React", "TypeScript", "Node.js", "Docker", "AWS", "PostgreSQL", "Git"],
  },
  {
    name: "Divya Patel",
    email: "divya@student.com",
    department: "Information Technology",
    year: 3,
    cgpa: 8.4,
    readinessScore: 74,
    skills: ["JavaScript", "React", "HTML", "CSS", "Tailwind CSS", "Figma"],
  },
  {
    name: "Aditya Singh",
    email: "aditya@student.com",
    department: "Mechanical Engineering",
    year: 4,
    cgpa: 7.2,
    readinessScore: 38,
    skills: ["Python", "Excel", "Data Analysis"],
  },
  {
    name: "Meena Iyer",
    email: "meena@student.com",
    department: "Computer Science",
    year: 2,
    cgpa: 9.3,
    readinessScore: 55,
    skills: ["Python", "C++", "DSA", "OOP"],
  },
  {
    name: "Vikram Bose",
    email: "vikram@student.com",
    department: "Information Technology",
    year: 4,
    cgpa: 8.0,
    readinessScore: 78,
    skills: ["Docker", "Kubernetes", "AWS", "CI/CD", "Linux", "Git"],
  },
  {
    name: "Ananya Das",
    email: "ananya@student.com",
    department: "Computer Science",
    year: 3,
    cgpa: 8.6,
    readinessScore: 70,
    skills: ["React", "Node.js", "MongoDB", "JavaScript", "REST API"],
  },
];

async function main() {
  console.log("Seeding students...");
  const password = await bcrypt.hash("student123", 10);

  for (const s of students) {
    // Skip if user already exists
    const existing = await prisma.user.findUnique({ where: { email: s.email } });
    if (existing) {
      console.log(`  ⏭  Skipping ${s.name} (already exists)`);
      continue;
    }

    // Create User
    const user = await prisma.user.create({
      data: { name: s.name, email: s.email, password, role: "STUDENT" },
    });

    // Create Student record
    const student = await prisma.student.create({
      data: {
        userId: user.id,
        department: s.department,
        year: s.year,
        cgpa: s.cgpa,
        readinessScore: s.readinessScore,
      },
    });

    // Attach skills
    for (const skillName of s.skills) {
      const skill = await prisma.skill.findUnique({ where: { name: skillName } });
      if (!skill) continue;
      await prisma.studentSkill.upsert({
        where: { studentId_skillId: { studentId: student.id, skillId: skill.id } },
        update: {},
        create: { studentId: student.id, skillId: skill.id },
      });
    }

    console.log(`  ✅ ${s.name} (${s.department} · Year ${s.year} · ${s.readinessScore}%)`);
  }

  console.log("\n✅ Student seeding complete!");
  console.log("📧 Login with any student email above");
  console.log("🔑 Password for all: student123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
