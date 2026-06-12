import { requireAlumni } from "@/lib/auth";
import { getAlumniRequests } from "@/actions/mentorship/get-alumni-requests";
import { toggleMentor } from "@/actions/mentorship/toggle-mentor";
import { acceptRequest } from "@/actions/mentorship/accept-request";
import { rejectRequest } from "@/actions/mentorship/reject-request";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import { Users, UserCheck, Clock, CheckCircle, XCircle } from "lucide-react";

export default async function AlumniMentorshipPage() {
  const alumni = await requireAlumni();
  const requests = await getAlumniRequests(alumni.id);

  const pending  = requests.filter((r) => r.status === "PENDING");
  const accepted = requests.filter((r) => r.status === "ACCEPTED");
  const rejected = requests.filter((r) => r.status === "REJECTED");

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="alumni" />
      <div className="flex-1 overflow-auto">
        <Navbar title="Mentorship" userName={alumni.user.name} userRole="Alumni" />
        <main className="p-6 space-y-6">

          {/* ── Mentor Toggle Card ── */}
          <div className={`rounded-2xl border-2 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
            alumni.isMentor
              ? "bg-emerald-50 border-emerald-200"
              : "bg-white border-slate-200"
          }`}>
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-sm ${
                alumni.isMentor ? "bg-emerald-100" : "bg-slate-100"
              }`}>
                {alumni.isMentor ? "🟢" : "⚪"}
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Mentor Availability</h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  {alumni.isMentor
                    ? "You are visible to students as an available mentor."
                    : "Enable mentorship to appear in the student mentor directory."}
                </p>
              </div>
            </div>
            <form action={async () => { "use server"; await toggleMentor(alumni.id, alumni.isMentor); }}>
              <button
                type="submit"
                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition whitespace-nowrap ${
                  alumni.isMentor
                    ? "bg-red-100 text-red-700 hover:bg-red-200 border border-red-200"
                    : "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm shadow-emerald-200"
                }`}
              >
                {alumni.isMentor ? "Disable Mentorship" : "Enable Mentorship"}
              </button>
            </form>
          </div>

          {/* ── Stats Row ── */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Pending",  value: pending.length,  icon: <Clock size={18} />,      color: "bg-amber-50 border-amber-200 text-amber-700" },
              { label: "Accepted", value: accepted.length, icon: <CheckCircle size={18} />, color: "bg-emerald-50 border-emerald-200 text-emerald-700" },
              { label: "Rejected", value: rejected.length, icon: <XCircle size={18} />,    color: "bg-red-50 border-red-200 text-red-600" },
            ].map((s) => (
              <div key={s.label} className={`rounded-xl border p-4 flex items-center gap-3 ${s.color}`}>
                {s.icon}
                <div>
                  <p className="text-2xl font-black">{s.value}</p>
                  <p className="text-xs font-semibold">{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Pending Requests ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
              <Clock size={18} className="text-amber-500" />
              <h2 className="font-bold text-slate-900">Pending Requests</h2>
              {pending.length > 0 && (
                <span className="ml-auto bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full">
                  {pending.length} new
                </span>
              )}
            </div>

            {pending.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-3xl mb-2">📭</p>
                <p className="text-slate-600 font-semibold">No pending requests</p>
                <p className="text-sm text-slate-400 mt-1">
                  {alumni.isMentor ? "Students will appear here when they send a request." : "Enable mentorship above to start receiving requests."}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {pending.map((req) => (
                  <div key={req.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm shrink-0">
                        {req.student.user.name[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">{req.student.user.name}</p>
                        <p className="text-xs text-slate-500">
                          {req.student.department} · Year {req.student.year}
                          {req.student.cgpa && ` · CGPA ${req.student.cgpa}`}
                        </p>
                        {req.message && (
                          <p className="text-xs text-slate-600 mt-1 italic bg-slate-50 px-2 py-1 rounded-lg">
                            &quot;{req.message}&quot;
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-slate-400 shrink-0">
                      {new Date(req.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                    <div className="flex gap-2 shrink-0">
                      <form action={async () => { "use server"; await acceptRequest(req.id); }}>
                        <button className="flex items-center gap-1.5 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition">
                          <CheckCircle size={14} /> Accept
                        </button>
                      </form>
                      <form action={async () => { "use server"; await rejectRequest(req.id); }}>
                        <button className="flex items-center gap-1.5 bg-white text-red-600 border border-red-200 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-50 transition">
                          <XCircle size={14} /> Reject
                        </button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Active Mentees ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
              <UserCheck size={18} className="text-emerald-600" />
              <h2 className="font-bold text-slate-900">Active Mentees</h2>
              <span className="ml-auto text-xs text-slate-400">{accepted.length} total</span>
            </div>

            {accepted.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-3xl mb-2">🤝</p>
                <p className="text-slate-600 font-semibold">No active mentees yet</p>
                <p className="text-sm text-slate-400 mt-1">Accept pending requests to start mentoring students.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      {["Student", "Department", "Year", "CGPA", "Email"].map((h) => (
                        <th key={h} className="text-left px-6 py-3 font-semibold text-slate-600">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {accepted.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50 transition">
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs shrink-0">
                              {req.student.user.name[0].toUpperCase()}
                            </div>
                            <span className="font-semibold text-slate-900">{req.student.user.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-3 text-slate-600">{req.student.department}</td>
                        <td className="px-6 py-3 text-slate-600">Year {req.student.year}</td>
                        <td className="px-6 py-3 text-slate-600">{req.student.cgpa ?? "—"}</td>
                        <td className="px-6 py-3 text-slate-500">{req.student.user.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </main>
      </div>
    </div>
  );
}
