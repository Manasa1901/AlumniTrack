import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const alumniData = [
  {
    name: "Rohan Kapoor",
    email: "rohan@alumni.com",
    company: "Google",
    jobRole: "Senior Software Engineer",
    experience: 5,
    skills: ["React", "TypeScript", "Node.js", "Docker", "AWS", "System Design"],
    electives: ["Cloud Computing", "Web Development"],
  },
  {
    name: "Nisha Verma",
    email: "nisha@alumni.com",
    company: "Microsoft",
    jobRole: "Data Scientist",
    experience: 3,
    skills: ["Python", "Machine Learning", "TensorFlow", "Pandas", "NumPy", "Azure"],
    electives: ["Machine Learning", "Data Science", "Artificial Intelligence"],
  },
  {
    name: "Suresh Babu",
    email: "suresh@alumni.com",
    company: "Amazon",
    jobRole: "Backend Engineer",
    experience: 4,
    skills: ["Java", "Spring Boot", "PostgreSQL", "AWS", "Microservices", "Docker"],
    electives: ["Cloud Computing", "DevOps"],
  },
  {
    name: "Kavitha Raj",
    email: "kavitha@alumni.com",
    company: "Infosys",
    jobRole: "Full Stack Developer",
    experience: 2,
    skills: ["React", "Node.js", "JavaScript", "MySQL", "Git", "REST API"],
    electives: ["Web Development"],
  },
  {
    name: "Deepak Menon",
    email: "deepak@alumni.com",
    company: "Wipro",
    jobRole: "DevOps Engineer",
    experience: 6,
    skills: ["Docker", "Kubernetes", "AWS", "CI/CD", "Linux", "Terraform", "Jenkins"],
    electives: ["DevOps", "Cloud Computing"],
  },
  {
    name: "Anjali Gupta",
    email: "anjali@alumni.com",
    company: "Razorpay",
    jobRole: "Frontend Engineer",
    experience: 2,
    skills: ["React", "TypeScript", "JavaScript", "Tailwind CSS", "Figma", "Jest"],
    electives: ["Web Development", "Mobile Development"],
  },
  {
    name: "Manoj Tiwari",
    email: "manoj@alumni.com",
    company: "TCS",
    jobRole: "ML Engineer",
    experience: 3,
    skills: ["Python", "PyTorch", "Scikit-learn", "Pandas", "Machine Learning", "Deep Learning"],
    electives: ["Machine Learning", "Artificial Intelligence", "Data Science"],
  },
  {
    name: "Lakshmi Prasad",
    email: "lakshmi@alumni.com",
    company: "Freshworks",
    jobRole: "Software Engineer",
    experience: 1,
    skills: ["JavaScript", "React", "Node.js", "PostgreSQL", "Git", "REST API"],
    electives: ["Web Development"],
  },
  {
    name: "Vishal Sharma",
    email: "vishal@alumni.com",
    company: "HCL",
    jobRole: "Cloud Architect",
    experience: 7,
    skills: ["AWS", "Azure", "Google Cloud", "Kubernetes", "Terraform", "Docker", "Linux"],
    electives: ["Cloud Computing", "DevOps", "Cybersecurity"],
  },
  {
    name: "Pooja Nambiar",
    email: "pooja@alumni.com",
    company: "Zoho",
    jobRole: "Product Engineer",
    experience: 2,
    skills: ["React", "Node.js", "TypeScript", "MongoDB", "REST API", "Agile"],
    electives: ["Web Development", "Mobile Development"],
  },
];

async function main() {
  console.log("Seeding alumni...");
  const password = await bcrypt.hash("alumni123", 10);

  for (const a of alumniData) {
    const existing = await prisma.user.findUnique({ where: { email: a.email } });
    if (existing) {
      console.log(`  ⏭  Skipping ${a.name} (already exists)`);
      continue;
    }

    // Create User
    const user = await prisma.user.create({
      data: { name: a.name, email: a.email, password, role: "ALUMNI" },
    });

    // Create Alumni record
    const alumni = await prisma.alumni.create({
      data: {
        userId: user.id,
        company: a.company,
        jobRole: a.jobRole,
        experience: a.experience,
      },
    });

    // Attach skills
    for (const skillName of a.skills) {
      const skill = await prisma.skill.findUnique({ where: { name: skillName } });
      if (!skill) continue;
      await prisma.alumniSkill.upsert({
        where: { alumniId_skillId: { alumniId: alumni.id, skillId: skill.id } },
        update: {},
        create: { alumniId: alumni.id, skillId: skill.id },
      });
    }

    // Attach electives
    for (const electiveName of a.electives) {
      const elective = await prisma.elective.findUnique({ where: { name: electiveName } });
      if (!elective) continue;
      await prisma.alumniElective.upsert({
        where: { alumniId_electiveId: { alumniId: alumni.id, electiveId: elective.id } },
        update: {},
        create: { alumniId: alumni.id, electiveId: elective.id },
      });
    }

    console.log(`  ✅ ${a.name} · ${a.jobRole} @ ${a.company} · ${a.experience} yrs`);
  }

  console.log("\n✅ Alumni seeding complete!");
  console.log("📧 Login with any alumni email above");
  console.log("🔑 Password for all: alumni123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
