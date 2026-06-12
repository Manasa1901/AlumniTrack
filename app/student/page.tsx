import { requireStudent } from "@/lib/auth";
import { getMatchedJobs } from "@/actions/student/matching/matching-actions";
import { getStudentRequests } from "@/actions/mentorship/get-student-requests";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import DashboardCard from "@/components/DashboardCard";
import SkillBadge from "@/components/SkillBadge";
import { Target, Wrench, Briefcase, BookOpen, Users } from "lucide-react";

export default async function StudentPage() {
  const student = await requireStudent();
  const [matchedJobs, mentorRequests] = await Promise.all([
    getMatchedJobs(student.id),
    getStudentRequests(student.id),
  ]);
  const topJobs = matchedJobs.slice(0, 3);
  const allMissingSkills = [...new Set(matchedJobs.flatMap((j) => j.missingSkills))].slice(0, 8);
  const acceptedMentor = mentorRequests.find((r) => r.status === "ACCEPTED");

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="student" />
      <div className="flex-1 overflow-auto">
        <Navbar title="Student Dashboard" userName={student.user.name} userRole="Student" />
        <main className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <DashboardCard title="Readiness Score" value={`${student.readinessScore ?? 0}%`} icon={<Target size={20} />} color="bg-blue-600" />
            <DashboardCard title="Skills" value={student.skills.length} icon={<Wrench size={20} />} color="bg-purple-600" />
            <DashboardCard title="Matched Jobs" value={matchedJobs.length} icon={<Briefcase size={20} />} color="bg-amber-500" />
            <DashboardCard title="Mentorship" value={acceptedMentor ? "Active" : `${mentorRequests.length} sent`} icon={<Users size={20} />} color="bg-pink-600" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-base font-bold text-slate-900 mb-3">Missing Skills</h2>
              {allMissingSkills.length === 0 ? (
                <p className="text-sm text-slate-500">Run skill gap analysis to see missing skills</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {allMissingSkills.map((s) => <SkillBadge key={s} name={s} variant="red" />)}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-base font-bold text-slate-900 mb-3">Your Skills</h2>
              {student.skills.length === 0 ? (
                <p className="text-sm text-slate-500">No skills detected yet. Upload your resume.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {student.skills.map((s) => <SkillBadge key={s.skillId} name={s.skill.name} variant="blue" />)}
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-base font-bold text-slate-900 mb-4">Top Opportunities</h2>
            {topJobs.length === 0 ? (
              <p className="text-sm text-slate-500">No job matches yet. Upload your resume on the Skill Gap page.</p>
            ) : (
              <div className="space-y-3">
                {topJobs.map((job) => (
                  <div key={job.id} className="flex items-center justify-between border border-slate-200 rounded-lg px-4 py-3 hover:bg-slate-50 transition">
                    <div>
                      <p className="font-semibold text-slate-900">{job.role}</p>
                      <p className="text-sm text-slate-600">{job.company}</p>
                    </div>
                    <span className="bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-full">
                      {job.score}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Mentorship highlight */}
          {acceptedMentor && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-black text-lg shrink-0">
                {acceptedMentor.alumni.user.name[0].toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">Your Mentor</p>
                <p className="font-bold text-slate-900">{acceptedMentor.alumni.user.name}</p>
                <p className="text-sm text-slate-600">{acceptedMentor.alumni.jobRole} · {acceptedMentor.alumni.company}</p>
              </div>
              <a href="/student/mentorship" className="text-sm font-semibold text-emerald-700 hover:underline">
                View →
              </a>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
