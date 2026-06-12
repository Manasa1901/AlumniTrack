import { requireAlumni } from "@/lib/auth";
import { getAlumniRequests } from "@/actions/mentorship/get-alumni-requests";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import DashboardCard from "@/components/DashboardCard";
import { Briefcase, Building2, Star, BookOpen, Award, Users } from "lucide-react";

export default async function AlumniDashboard() {
  const alumni = await requireAlumni();
  const requests = await getAlumniRequests(alumni.id);
  const activeMentees = requests.filter((r) => r.status === "ACCEPTED");
  const pendingRequests = requests.filter((r) => r.status === "PENDING");

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="alumni" />
      <div className="flex-1 overflow-auto">
        <Navbar title="Alumni Dashboard" userName={alumni.user.name} userRole="Alumni" />
        <main className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <DashboardCard title="Current Company" value={alumni.company} icon={<Building2 size={20} />} color="bg-blue-600" />
            <DashboardCard title="Job Role" value={alumni.jobRole} icon={<Briefcase size={20} />} color="bg-purple-600" />
            <DashboardCard title="Experience" value={`${alumni.experience} yrs`} icon={<Award size={20} />} color="bg-amber-500" />
            <DashboardCard title="Skills" value={alumni.skills.length} icon={<Star size={20} />} color="bg-emerald-600" />
            <DashboardCard title="Active Mentees" value={activeMentees.length} icon={<Users size={20} />} color="bg-pink-600" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-base font-bold text-slate-900 mb-4">Your Skills</h2>
              {alumni.skills.length === 0 ? (
                <p className="text-sm text-slate-500">No skills added yet</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {alumni.skills.map((s) => (
                    <span key={s.skillId} className="bg-blue-100 text-blue-800 font-medium px-3 py-1 rounded-full text-sm">
                      {s.skill.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-base font-bold text-slate-900 mb-4">Electives Taken</h2>
              {alumni.electives.length === 0 ? (
                <p className="text-sm text-slate-500">No electives added yet</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {alumni.electives.map((e) => (
                    <span key={e.electiveId} className="bg-emerald-100 text-emerald-800 font-medium px-3 py-1 rounded-full text-sm">
                      {e.elective.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Pending mentorship alert */}
          {pendingRequests.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🔔</span>
                <div>
                  <p className="font-bold text-slate-900">
                    {pendingRequests.length} pending mentorship request{pendingRequests.length > 1 ? "s" : ""}
                  </p>
                  <p className="text-sm text-slate-600">Students are waiting for your response.</p>
                </div>
              </div>
              <a href="/alumni/mentorship"
                className="shrink-0 bg-amber-500 text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-amber-600 transition">
                Review Now →
              </a>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
