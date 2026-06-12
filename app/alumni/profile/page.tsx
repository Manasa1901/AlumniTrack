import { requireAlumni } from "@/lib/auth";
import {
  updateAlumniProfile,
  getAllSkills,
  addAlumniSkill,
  removeAlumniSkill,
} from "@/actions/alumni/alumni-actions";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";

const inputClass =
  "w-full border border-slate-300 rounded-lg px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500";

export default async function AlumniProfilePage() {
  const alumni = await requireAlumni();
  const allSkills = await getAllSkills();

  const mySkillIds = new Set(alumni.skills.map((s) => s.skillId));
  const availableSkills = allSkills.filter((s) => !mySkillIds.has(s.id));

  async function handleUpdate(formData: FormData) {
    "use server";
    await updateAlumniProfile(alumni.id, {
      company: formData.get("company") as string,
      jobRole: formData.get("jobRole") as string,
      experience: Number(formData.get("experience")),
    });
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar role="alumni" />
      <div className="flex-1 overflow-auto">
        <Navbar title="Alumni Profile" userName={alumni.user.name} userRole="Alumni" />
        <main className="p-6 max-w-2xl space-y-6">

          {/* ── Profile Details ── */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold shrink-0">
                {alumni.user.name[0].toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{alumni.user.name}</h2>
                <p className="text-sm text-slate-600">{alumni.user.email}</p>
              </div>
            </div>

            <form action={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Company</label>
                <input name="company" defaultValue={alumni.company} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Job Role</label>
                <input name="jobRole" defaultValue={alumni.jobRole} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Experience (years)
                </label>
                <input
                  name="experience"
                  type="number"
                  defaultValue={alumni.experience}
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 transition"
              >
                Save Changes
              </button>
            </form>
          </div>

          {/* ── My Skills ── */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">My Skills</h2>
              <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2.5 py-1 rounded-full">
                {alumni.skills.length} added
              </span>
            </div>

            {alumni.skills.length === 0 ? (
              <p className="text-sm text-slate-500">No skills added yet. Add from the list below.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {alumni.skills.map((s) => (
                  <form
                    key={s.skillId}
                    action={async () => {
                      "use server";
                      await removeAlumniSkill(alumni.id, s.skillId);
                    }}
                  >
                    <button
                      type="submit"
                      className="group inline-flex items-center gap-1.5 bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-red-100 hover:text-red-700 transition"
                    >
                      {s.skill.name}
                      <span className="opacity-0 group-hover:opacity-100 transition text-red-500 font-bold">
                        ✕
                      </span>
                    </button>
                  </form>
                ))}
              </div>
            )}
          </div>

          {/* ── Add Skills ── */}
          {availableSkills.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-base font-bold text-slate-900 mb-1">Add Skills</h2>
              <p className="text-xs text-slate-500 mb-4">
                Click any skill to add it to your profile
              </p>
              <div className="flex flex-wrap gap-2">
                {availableSkills.map((s) => (
                  <form
                    key={s.id}
                    action={async () => {
                      "use server";
                      await addAlumniSkill(alumni.id, s.id);
                    }}
                  >
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-blue-600 hover:text-white transition border border-slate-200 hover:border-blue-600"
                    >
                      <span className="text-slate-400 group-hover:text-white">+</span>
                      {s.name}
                    </button>
                  </form>
                ))}
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
