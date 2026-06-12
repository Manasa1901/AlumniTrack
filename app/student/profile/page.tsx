import { requireStudent } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";

export default async function ProfilePage() {
  const student = await requireStudent();

  const fields = [
    { label: "Full Name", value: student.user.name },
    { label: "Email", value: student.user.email },
    { label: "Department", value: student.department },
    { label: "Year", value: `Year ${student.year}` },
    { label: "CGPA", value: student.cgpa ? String(student.cgpa) : "Not set" },
    { label: "Readiness Score", value: `${student.readinessScore ?? 0}%` },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="student" />
      <div className="flex-1 overflow-auto">
        <Navbar title="My Profile" userName={student.user.name} userRole="Student" />
        <main className="p-6 max-w-xl">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold shrink-0">
                {student.user.name[0].toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{student.user.name}</h2>
                <p className="text-sm text-slate-600">{student.user.email}</p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {fields.map(({ label, value }) => (
                <div key={label} className="py-3 flex justify-between items-center">
                  <span className="text-sm font-semibold text-slate-600">{label}</span>
                  <span className="text-sm font-medium text-slate-900">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
