import { requireOfficer } from "@/lib/auth";
import { getAllCompanies, addCompany, updateCompanyStatus } from "@/actions/officer/officer-actions";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";

const statusStyle: Record<string, string> = {
  INVITED: "bg-blue-100 text-blue-800",
  INTERVIEWING: "bg-amber-100 text-amber-800",
  HIRED: "bg-emerald-100 text-emerald-800",
  REJECTED: "bg-red-100 text-red-800",
};

export default async function CompaniesPage() {
  const user = await requireOfficer();
  const companies = await getAllCompanies();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="officer" />
      <div className="flex-1 overflow-auto">
        <Navbar title="Companies" userName={user.name} userRole="Officer" />
        <main className="p-6 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-base font-bold text-slate-900 mb-4">Add Company</h2>
            <form action={addCompany} className="flex gap-3 flex-wrap">
              <input name="name" placeholder="Company name" required
                className="border border-slate-300 rounded-lg px-4 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input name="contactEmail" type="email" placeholder="Contact email (optional)"
                className="border border-slate-300 rounded-lg px-4 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <button type="submit" className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition">
                Add Company
              </button>
            </form>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["Company", "Contact Email", "Status", "Update Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 font-semibold text-slate-700">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {companies.length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-10 text-slate-500">No companies added yet</td></tr>
                ) : (
                  companies.map((c) => (
                    <tr key={c.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">{c.name}</td>
                      <td className="px-4 py-3 text-slate-700">{c.contactEmail ?? "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${statusStyle[c.hiringStatus]}`}>
                          {c.hiringStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <form className="flex gap-2 flex-wrap">
                          {["INVITED", "INTERVIEWING", "HIRED", "REJECTED"].filter((s) => s !== c.hiringStatus).map((s) => (
                            <button key={s} formAction={async () => { "use server"; await updateCompanyStatus(c.id, s); }}
                              className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline">
                              → {s}
                            </button>
                          ))}
                        </form>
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
