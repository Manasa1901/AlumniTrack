import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const skills = [
  "JavaScript", "TypeScript", "Python", "Java", "C", "C++", "C#", "Go", "Rust", "PHP",
  "React", "Next.js", "Vue.js", "Angular", "Svelte",
  "Node.js", "Express", "FastAPI", "Django", "Spring Boot", "Laravel",
  "HTML", "CSS", "Tailwind CSS", "Bootstrap", "SASS",
  "PostgreSQL", "MySQL", "MongoDB", "Redis", "SQLite", "Firebase",
  "AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Terraform",
  "Git", "GitHub", "Linux", "Bash", "CI/CD", "Jenkins",
  "REST API", "GraphQL", "WebSockets", "Microservices",
  "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Pandas", "NumPy", "Scikit-learn",
  "Data Analysis", "Power BI", "Tableau", "Excel",
  "System Design", "OOP", "DSA", "Agile", "Scrum",
  "Figma", "UI/UX", "Postman", "Jest", "Selenium", "Cypress",
];

const electives = [
  { name: "Cloud Computing", description: "AWS, Azure, GCP fundamentals" },
  { name: "Machine Learning", description: "ML algorithms and model training" },
  { name: "Web Development", description: "Full stack web development" },
  { name: "Data Science", description: "Data analysis and visualization" },
  { name: "Cybersecurity", description: "Network security and ethical hacking" },
  { name: "Mobile Development", description: "iOS and Android app development" },
  { name: "DevOps", description: "CI/CD, Docker, Kubernetes" },
  { name: "Blockchain", description: "Smart contracts and DeFi" },
  { name: "Internet of Things", description: "Embedded systems and IoT protocols" },
  { name: "Artificial Intelligence", description: "AI concepts and applications" },
];

const jobPostings = [
  {
    company: "Google",
    role: "Frontend Developer",
    description: "Build scalable web UIs using React and TypeScript.",
    skills: ["React", "TypeScript", "JavaScript", "HTML", "CSS", "Git"],
  },
  {
    company: "Amazon",
    role: "Backend Engineer",
    description: "Design and build RESTful APIs and microservices.",
    skills: ["Node.js", "Python", "PostgreSQL", "Docker", "AWS", "REST API"],
  },
  {
    company: "Microsoft",
    role: "Full Stack Developer",
    description: "Develop end-to-end features across web applications.",
    skills: ["React", "Node.js", "TypeScript", "PostgreSQL", "Azure", "Git"],
  },
  {
    company: "Infosys",
    role: "Software Developer",
    description: "Develop and maintain enterprise Java applications.",
    skills: ["Java", "Spring Boot", "MySQL", "REST API", "Git", "Agile"],
  },
  {
    company: "TCS",
    role: "Python Developer",
    description: "Build data pipelines and automation scripts.",
    skills: ["Python", "Django", "PostgreSQL", "Docker", "Git", "Linux"],
  },
  {
    company: "Zoho",
    role: "Full Stack Intern",
    description: "Work on full stack features using modern web technologies.",
    skills: ["JavaScript", "React", "Node.js", "MySQL", "HTML", "CSS"],
  },
  {
    company: "Wipro",
    role: "Data Analyst",
    description: "Analyze large datasets and create dashboards.",
    skills: ["Python", "Pandas", "NumPy", "Power BI", "Excel", "SQL".replace("SQL", "PostgreSQL")],
  },
  {
    company: "HCL",
    role: "DevOps Engineer",
    description: "Manage CI/CD pipelines and cloud infrastructure.",
    skills: ["Docker", "Kubernetes", "AWS", "CI/CD", "Linux", "Bash"],
  },
  {
    company: "Freshworks",
    role: "React Developer",
    description: "Build customer-facing SaaS product UI.",
    skills: ["React", "JavaScript", "TypeScript", "REST API", "Git", "Jest"],
  },
  {
    company: "Razorpay",
    role: "Backend Developer",
    description: "Build payment gateway APIs and integrations.",
    skills: ["Node.js", "PostgreSQL", "Redis", "Docker", "REST API", "TypeScript"],
  },
];

async function main() {
  console.log("Seeding skills...");
  for (const name of skills) {
    await prisma.skill.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  console.log(`✅ ${skills.length} skills seeded`);

  console.log("Seeding electives...");
  for (const e of electives) {
    await prisma.elective.upsert({
      where: { name: e.name },
      update: {},
      create: e,
    });
  }
  console.log(`✅ ${electives.length} electives seeded`);

  console.log("Seeding job postings...");
  for (const jp of jobPostings) {
    const existing = await prisma.jobPosting.findFirst({
      where: { company: jp.company, role: jp.role },
    });
    if (existing) continue;

    const job = await prisma.jobPosting.create({
      data: { company: jp.company, role: jp.role, description: jp.description },
    });

    for (const skillName of jp.skills) {
      const skill = await prisma.skill.findUnique({ where: { name: skillName } });
      if (!skill) continue;
      await prisma.jobSkill.upsert({
        where: { jobId_skillId: { jobId: job.id, skillId: skill.id } },
        update: {},
        create: { jobId: job.id, skillId: skill.id },
      });
    }
  }
  console.log(`✅ ${jobPostings.length} job postings seeded`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
