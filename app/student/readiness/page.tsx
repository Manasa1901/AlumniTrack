import { requireStudent } from "@/lib/auth";
import { getMatchedJobs } from "@/actions/student/matching/matching-actions";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import SkillBadge from "@/components/SkillBadge";

export default async function ReadinessPage() {
  const student = await requireStudent();
  const matchedJobs = await getMatchedJobs(student.id);
  const score = student.readinessScore ?? 0;
  const missingSkills = [...new Set(matchedJobs.flatMap((j) => j.missingSkills))];

  const scoreColor = score >= 70 ? "#10b981" : score >= 40 ? "#f59e0b" : "#ef4444";
  const scoreLabel = score >= 70 ? "Ready for placement 🟢" : score >= 40 ? "Improving 🟡" : "Needs improvement 🔴";

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="student" />
      <div className="flex-1 overflow-auto">
        <Navbar title="Placement Readiness" userName={student.user.name} userRole="Student" />
        <main className="p-6 max-w-2xl space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center gap-8">
            <div className="relative w-28 h-28 shrink-0">
              <svg className="w-28 h-28 -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                <circle
                  cx="18" cy="18" r="15.9" fill="none"
                  stroke={scoreColor} strokeWidth="3"
                  strokeDasharray={`${score} ${100 - score}`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-slate-900">
                {score}%
              </span>
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-900">{score}%</p>
              <p className="text-sm font-medium text-slate-700 mt-1">{scoreLabel}</p>
              <p className="text-xs text-slate-500 mt-1">Based on job skill matches</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-base font-bold text-slate-900 mb-3">Skills to Improve</h2>
            {missingSkills.length === 0 ? (
              <p className="text-sm text-slate-500">Upload your resume to see missing skills</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {missingSkills.map((s) => <SkillBadge key={s} name={s} variant="red" />)}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-base font-bold text-slate-900 mb-3">Current Skills</h2>
            {student.skills.length === 0 ? (
              <p className="text-sm text-slate-500">No skills detected yet</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {student.skills.map((s) => <SkillBadge key={s.skillId} name={s.skill.name} variant="green" />)}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
