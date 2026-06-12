import { requireStudent } from "@/lib/auth";
import { getAllAlumni } from "@/actions/mentorship/get-all-alumni";
import { getStudentRequests } from "@/actions/mentorship/get-student-requests";
import { sendMentorshipRequest } from "@/actions/mentorship/send-request";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import SkillBadge from "@/components/SkillBadge";
import { Users, Clock, CheckCircle, XCircle, Briefcase, Award, Search, Star } from "lucide-react";

const statusConfig = {
  PENDING:  { label: "Pending",  cls: "bg-amber-100 text-amber-700 border-amber-200",     icon: "⏳" },
  ACCEPTED: { label: "Accepted", cls: "bg-emerald-100 text-emerald-700 border-emerald-200", icon: "✅" },
  REJECTED: { label: "Rejected", cls: "bg-red-100 text-red-600 border-red-200",            icon: "❌" },
};

export default async function StudentMentorshipPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; company?: string; tab?: string }>;
}) {
  const student = await requireStudent();
  const params  = await searchParams;

  const [allAlumni, myRequests] = await Promise.all([
    getAllAlumni(),
    getStudentRequests(student.id),
  ]);

  const requestMap = new Map(myRequests.map((r) => [r.alumni.id, r]));

  // Filters
  const search  = params.search?.toLowerCase() ?? "";
  const company = params.company ?? "";
  const tab     = params.tab ?? "available";

  const availableMentors = allAlumni.filter((a) => a.isMentor);
  const companies = [...new Set(allAlumni.map((a) => a.company))].sort();

  const filterAlumni = (list: typeof allAlumni) =>
    list.filter((a) => {
      const matchSearch =
        !search ||
        a.user.name.toLowerCase().includes(search) ||
        a.jobRole.toLowerCase().includes(search) ||
        a.company.toLowerCase().includes(search) ||
        a.skills.some((s) => s.skill.name.toLowerCase().includes(search));
      const matchCompany = !company || a.company === company;
      return matchSearch && matchCompany;
    });

  const displayList = filterAlumni(tab === "available" ? availableMentors : allAlumni);

  const pendingCount  = myRequests.filter((r) => r.status === "PENDING").length;
  const acceptedCount = myRequests.filter((r) => r.status === "ACCEPTED").length;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="student" />
      <div className="flex-1 overflow-auto">
        <Navbar title="Mentorship" userName={student.user.name} userRole="Student" />
        <main className="p-6 space-y-6">

          {/* ── Stats ── */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Available Mentors", value: availableMentors.length, icon: <Star size={18} />,        color: "bg-blue-50 border-blue-200 text-blue-700" },
              { label: "Requests Sent",     value: myRequests.length,        icon: <Clock size={18} />,       color: "bg-amber-50 border-amber-200 text-amber-700" },
              { label: "Accepted",          value: acceptedCount,            icon: <CheckCircle size={18} />, color: "bg-emerald-50 border-emerald-200 text-emerald-700" },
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

          {/* ── Browse Section ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">

            {/* Tabs + Search bar */}
            <div className="px-6 pt-5 pb-0 border-b border-slate-100 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <h2 className="font-bold text-slate-900 text-lg">Find a Mentor</h2>
                <span className="text-xs text-slate-400">{displayList.length} result{displayList.length !== 1 ? "s" : ""}</span>
              </div>

              {/* Tab switcher */}
              <div className="flex gap-1">
                {[
                  { key: "available", label: `⭐ Available Mentors (${availableMentors.length})` },
                  { key: "all",       label: `👥 All Alumni (${allAlumni.length})` },
                ].map((t) => (
                  <a
                    key={t.key}
                    href={`?tab=${t.key}${search ? `&search=${search}` : ""}${company ? `&company=${company}` : ""}`}
                    className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition ${
                      tab === t.key
                        ? "border-blue-600 text-blue-600"
                        : "border-transparent text-slate-500 hover:text-slate-700"
                    }`}
                  >
                    {t.label}
                  </a>
                ))}
              </div>
            </div>

            {/* Search & Filter */}
            <form method="GET" className="px-6 py-4 flex gap-3 flex-wrap border-b border-slate-100 bg-slate-50">
              <input type="hidden" name="tab" value={tab} />
              <div className="relative flex-1 min-w-48">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  name="search"
                  defaultValue={params.search}
                  placeholder="Search by name, role, company or skill..."
                  className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                />
              </div>
              <select
                name="company"
                defaultValue={params.company}
                className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">All Companies</option>
                {companies.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <button type="submit" className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition">
                Search
              </button>
              {(search || company) && (
                <a href={`?tab=${tab}`} className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-700 border border-slate-200 rounded-lg bg-white transition">
                  Clear
                </a>
              )}
            </form>

            {/* Alumni Grid */}
            {displayList.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="text-4xl mb-3">🔍</p>
                <p className="font-semibold text-slate-700">No results found</p>
                <p className="text-sm text-slate-400 mt-1">
                  {tab === "available"
                    ? "No mentors match your search. Try the All Alumni tab to request any alumni."
                    : "Try a different search term or clear the filters."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 p-6">
                {displayList.map((alumni) => {
                  const req    = requestMap.get(alumni.id);
                  const status = req?.status;

                  return (
                    <div
                      key={alumni.id}
                      className="relative border border-slate-200 rounded-2xl p-5 hover:border-blue-300 hover:shadow-md transition-all group flex flex-col gap-4"
                    >
                      {/* Mentor badge */}
                      {alumni.isMentor && (
                        <span className="absolute top-3 right-3 bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                          ⭐ Mentor
                        </span>
                      )}

                      {/* Profile header */}
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-black text-xl shrink-0 shadow-sm">
                          {alumni.user.name[0].toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-slate-900 truncate">{alumni.user.name}</p>
                          <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                            <Briefcase size={11} />
                            <span className="truncate">{alumni.jobRole}</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-slate-500">
                            <Award size={11} />
                            <span>{alumni.company} · {alumni.experience} yr{alumni.experience !== 1 ? "s" : ""} exp</span>
                          </div>
                        </div>
                      </div>

                      {/* Skills */}
                      {alumni.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {alumni.skills.slice(0, 4).map((s) => (
                            <SkillBadge key={s.skillId} name={s.skill.name} variant="blue" />
                          ))}
                          {alumni.skills.length > 4 && (
                            <span className="text-xs text-slate-400 font-medium self-center">
                              +{alumni.skills.length - 4}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Action area */}
                      {!status ? (
                        <form
                          action={async (formData: FormData) => {
                            "use server";
                            const message = formData.get("message") as string;
                            await sendMentorshipRequest(student.id, alumni.id, message || undefined);
                          }}
                          className="space-y-2 mt-auto"
                        >
                          <textarea
                            name="message"
                            placeholder="Write a short message (optional)..."
                            rows={2}
                            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <button
                            type="submit"
                            className="w-full bg-blue-600 text-white text-sm font-bold py-2.5 rounded-xl hover:bg-blue-700 active:scale-95 transition-all"
                          >
                            Request Mentorship
                          </button>
                        </form>
                      ) : (
                        <div className={`mt-auto text-center text-sm font-semibold py-2.5 rounded-xl border ${statusConfig[status].cls}`}>
                          {statusConfig[status].icon} {
                            status === "ACCEPTED" ? "You are being mentored!" :
                            status === "REJECTED" ? "Request was declined" :
                            "Request sent — awaiting response"
                          }
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── My Requests ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
              <Clock size={18} className="text-slate-500" />
              <h2 className="font-bold text-slate-900">My Requests</h2>
              {pendingCount > 0 && (
                <span className="ml-auto bg-amber-100 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full border border-amber-200">
                  {pendingCount} pending
                </span>
              )}
            </div>

            {myRequests.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-3xl mb-2">📤</p>
                <p className="font-semibold text-slate-700">No requests sent yet</p>
                <p className="text-sm text-slate-400 mt-1">Browse alumni above and send your first request!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      {["Mentor", "Company", "Role", "Experience", "Sent On", "Status"].map((h) => (
                        <th key={h} className="text-left px-6 py-3 font-semibold text-slate-600">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {myRequests.map((req) => {
                      const cfg = statusConfig[req.status];
                      return (
                        <tr key={req.id} className="hover:bg-slate-50 transition">
                          <td className="px-6 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                                {req.alumni.user.name[0].toUpperCase()}
                              </div>
                              <div>
                                <p className="font-semibold text-slate-900">{req.alumni.user.name}</p>
                                {req.alumni.isMentor && (
                                  <p className="text-xs text-emerald-600 font-medium">⭐ Mentor</p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-3 text-slate-600">{req.alumni.company}</td>
                          <td className="px-6 py-3 text-slate-600">{req.alumni.jobRole}</td>
                          <td className="px-6 py-3 text-slate-600">{req.alumni.experience} yr{req.alumni.experience !== 1 ? "s" : ""}</td>
                          <td className="px-6 py-3 text-slate-500">
                            {new Date(req.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </td>
                          <td className="px-6 py-3">
                            <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border ${cfg.cls}`}>
                              {cfg.icon} {cfg.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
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
