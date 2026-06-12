import { requireStudent } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import SkillBadge from "@/components/SkillBadge";

export default async function SkillsPage() {
  const student = await requireStudent();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="student" />
      <div className="flex-1 overflow-auto">
        <Navbar title="My Skills" userName={student.user.name} userRole="Student" />
        <main className="p-6 max-w-2xl">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Detected Skills</h2>
              <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2.5 py-1 rounded-full">
                {student.skills.length} skills
              </span>
            </div>

            {student.skills.length === 0 ? (
              <div className="text-center py-10">
                <p className="text-2xl mb-2">🧠</p>
                <p className="text-slate-700 font-semibold">No skills detected yet</p>
                <p className="text-sm text-slate-500 mt-1">
                  Upload your resume on the{" "}
                  <a href="/student/skill-gap" className="text-blue-600 hover:underline font-medium">
                    Skill Gap
                  </a>{" "}
                  page to auto-detect your skills.
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {student.skills.map((s) => (
                  <SkillBadge key={s.skillId} name={s.skill.name} variant="blue" />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
