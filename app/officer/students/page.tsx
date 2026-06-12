import { requireOfficer } from "@/lib/auth";
import { getAllStudents } from "@/actions/officer/officer-actions";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import SkillBadge from "@/components/SkillBadge";

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; department?: string }>;
}) {
  const user = await requireOfficer();
  const params = await searchParams;
  const students = await getAllStudents(params.search, params.department);
  const departments = [...new Set(students.map((s) => s.department))];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="officer" />
      <div className="flex-1 overflow-auto">
        <Navbar title="Students" userName={user.name} userRole="Officer" />
        <main className="p-6 space-y-4">
          <form method="GET" className="flex gap-3 flex-wrap">
            <input
              name="search"
              defaultValue={params.search}
              placeholder="Search by name..."
              className="border border-slate-300 rounded-lg px-4 py-2 text-sm text-slate-900 placeholder-slate-400 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              name="department"
              defaultValue={params.department}
              className="border border-slate-300 rounded-lg px-4 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Departments</option>
              {departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <button type="submit" className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition">
              Filter
            </button>
          </form>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["Name", "Department", "Year", "CGPA", "Readiness", "Skills"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 font-semibold text-slate-700">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-10 text-slate-500">No students found</td></tr>
                ) : (
                  students.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">{s.user.name}</td>
                      <td className="px-4 py-3 text-slate-700">{s.department}</td>
                      <td className="px-4 py-3 text-slate-700">{s.year}</td>
                      <td className="px-4 py-3 text-slate-700">{s.cgpa ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          (s.readinessScore ?? 0) >= 70 ? "bg-emerald-100 text-emerald-800"
                          : (s.readinessScore ?? 0) >= 40 ? "bg-amber-100 text-amber-800"
                          : "bg-red-100 text-red-800"
                        }`}>
                          {s.readinessScore ?? 0}%
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {s.skills.slice(0, 3).map((sk) => <SkillBadge key={sk.skillId} name={sk.skill.name} variant="gray" />)}
                          {s.skills.length > 3 && <span className="text-xs font-medium text-slate-600">+{s.skills.length - 3}</span>}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
