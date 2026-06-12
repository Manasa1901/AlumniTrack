import { requireOfficer } from "@/lib/auth";
import { getOfficerStats } from "@/actions/officer/officer-actions";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import DashboardCard from "@/components/DashboardCard";
import { Users, GraduationCap, Briefcase, TrendingUp } from "lucide-react";

export default async function OfficerDashboard() {
  const user = await requireOfficer();
  const stats = await getOfficerStats();

  const quickLinks = [
    { href: "/officer/students", icon: "🎓", label: "Manage Students", desc: "View profiles, skills and readiness scores" },
    { href: "/officer/companies", icon: "🏢", label: "Manage Companies", desc: "Track company hiring status" },
    { href: "/officer/jobs", icon: "💼", label: "Manage Jobs", desc: "Post and manage job listings" },
    { href: "/officer/analytics", icon: "📈", label: "Analytics", desc: "Charts and placement insights" },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="officer" />
      <div className="flex-1 overflow-auto">
        <Navbar title="Placement Officer Dashboard" userName={user.name} userRole="Officer" />
        <main className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <DashboardCard title="Total Students" value={stats.totalStudents} icon={<GraduationCap size={20} />} color="bg-blue-600" />
            <DashboardCard title="Total Alumni" value={stats.totalAlumni} icon={<Users size={20} />} color="bg-purple-600" />
            <DashboardCard title="Total Jobs" value={stats.totalJobs} icon={<Briefcase size={20} />} color="bg-amber-500" />
            <DashboardCard title="Avg Readiness" value={`${stats.avgReadiness}%`} icon={<TrendingUp size={20} />} color="bg-emerald-600" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md hover:border-blue-300 transition group"
              >
                <div className="text-2xl mb-3">{link.icon}</div>
                <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition">{link.label}</h3>
                <p className="text-sm text-slate-600 mt-1">{link.desc}</p>
              </a>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
