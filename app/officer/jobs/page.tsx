import { requireOfficer } from "@/lib/auth";
import { getAllJobs, createJob, deleteJob } from "@/actions/officer/officer-actions";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import SkillBadge from "@/components/SkillBadge";

const inputClass = "border border-slate-300 rounded-lg px-4 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500";

export default async function JobsPage() {
  const user = await requireOfficer();
  const jobs = await getAllJobs();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="officer" />
      <div className="flex-1 overflow-auto">
        <Navbar title="Job Postings" userName={user.name} userRole="Officer" />
        <main className="p-6 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-base font-bold text-slate-900 mb-4">Create Job Posting</h2>
            <form action={createJob} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input name="company" placeholder="Company name" required className={inputClass} />
              <input name="role" placeholder="Job role" required className={inputClass} />
              <textarea name="description" placeholder="Job description" required rows={3}
                className={`${inputClass} md:col-span-2`} />
              <input name="skills" placeholder="Required skills (comma-separated e.g. React, Node.js)"
                className={`${inputClass} md:col-span-2`} />
              <div className="md:col-span-2">
                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition">
                  Create Job
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-4">
            {jobs.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-10 text-center text-slate-500">
                No job postings yet
              </div>
            ) : (
              jobs.map((job) => (
                <div key={job.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900">{job.role}</h3>
                      <p className="text-sm font-medium text-slate-600">{job.company}</p>
                    </div>
                    <form action={async () => { "use server"; await deleteJob(job.id); }}>
                      <button className="text-sm font-semibold text-red-600 hover:text-red-800 border border-red-200 hover:border-red-400 px-3 py-1 rounded-lg transition">
                        Delete
                      </button>
                    </form>
                  </div>
                  <p className="text-sm text-slate-700 mt-2">{job.description}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {job.skills.map((s) => <SkillBadge key={s.skillId} name={s.skill.name} />)}
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
