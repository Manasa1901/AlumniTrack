"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = { label: string; href: string; icon: string };

const navByRole: Record<string, NavItem[]> = {
  student: [
    { label: "Dashboard", href: "/student", icon: "📊" },
    { label: "Profile", href: "/student/profile", icon: "👤" },
    { label: "Skills", href: "/student/skills", icon: "🛠️" },
    { label: "Jobs", href: "/student/jobs", icon: "💼" },
    { label: "Readiness", href: "/student/readiness", icon: "🎯" },
    { label: "Skill Gap", href: "/student/skill-gap", icon: "🧠" },
    { label: "Mentorship", href: "/student/mentorship", icon: "🤝" },
  ],
  alumni: [
    { label: "Dashboard", href: "/alumni", icon: "📊" },
    { label: "Profile", href: "/alumni/profile", icon: "👤" },
    { label: "Mentorship", href: "/alumni/mentorship", icon: "🤝" },
    { label: "Electives", href: "/alumni/electives", icon: "📚" },
  ],
  officer: [
    { label: "Dashboard", href: "/officer", icon: "📊" },
    { label: "Students", href: "/officer/students", icon: "🎓" },
    { label: "Companies", href: "/officer/companies", icon: "🏢" },
    { label: "Jobs", href: "/officer/jobs", icon: "💼" },
    { label: "Analytics", href: "/officer/analytics", icon: "📈" },
  ],
};

export default function Sidebar({ role = "student" }: { role?: string }) {
  const pathname = usePathname();
  const items = navByRole[role] ?? navByRole.student;

  return (
    <aside className="w-60 bg-slate-900 min-h-screen p-5 flex flex-col shrink-0">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-white">AlumniTrack</h1>
        <p className="text-xs text-slate-400 mt-1 capitalize">{role} portal</p>
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {items.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`px-4 py-2.5 rounded-lg transition text-sm font-medium flex items-center gap-3
                ${isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 pt-4 border-t border-slate-700">
        <p className="text-xs text-slate-500 text-center">AlumniTrack v1.0</p>
      </div>
    </aside>
  );
}
