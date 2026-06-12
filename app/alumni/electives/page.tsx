import { requireAlumni } from "@/lib/auth";
import {
  getAlumniElectives,
  getAllElectives,
  addAlumniElective,
  removeAlumniElective,
} from "@/actions/alumni/alumni-actions";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";

export default async function ElectivesPage() {
  const alumni = await requireAlumni();
  const [myElectives, allElectives] = await Promise.all([
    getAlumniElectives(alumni.id),
    getAllElectives(),
  ]);

  const myIds = new Set(myElectives.map((e) => e.electiveId));
  const available = allElectives.filter((e) => !myIds.has(e.id));

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="alumni" />
      <div className="flex-1">
        <Navbar title="Electives" userName={alumni.user.name} userRole="Alumni" />
        <main className="p-6 space-y-6">
          {/* My Electives */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-lg font-bold mb-4 text-gray-800">
              My Electives ({myElectives.length})
            </h2>
            {myElectives.length === 0 ? (
              <p className="text-gray-400 text-sm">No electives added yet</p>
            ) : (
              <div className="space-y-2">
                {myElectives.map((e) => (
                  <div
                    key={e.electiveId}
                    className="flex items-center justify-between border rounded-lg px-4 py-3"
                  >
                    <div>
                      <p className="font-medium">{e.elective.name}</p>
                      {e.elective.description && (
                        <p className="text-sm text-gray-500">{e.elective.description}</p>
                      )}
                    </div>
                    <form
                      action={async () => {
                        "use server";
                        await removeAlumniElective(alumni.id, e.electiveId);
                      }}
                    >
                      <button className="text-red-500 text-sm hover:text-red-700 transition">
                        Remove
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add Elective */}
          {available.length > 0 && (
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-bold mb-4 text-gray-800">Add Elective</h2>
              <div className="space-y-2">
                {available.map((e) => (
                  <div
                    key={e.id}
                    className="flex items-center justify-between border rounded-lg px-4 py-3"
                  >
                    <div>
                      <p className="font-medium">{e.name}</p>
                      {e.description && (
                        <p className="text-sm text-gray-500">{e.description}</p>
                      )}
                    </div>
                    <form
                      action={async () => {
                        "use server";
                        await addAlumniElective(alumni.id, e.id);
                      }}
                    >
                      <button className="bg-blue-600 text-white text-sm px-4 py-1.5 rounded-lg hover:bg-blue-700 transition">
                        Add
                      </button>
                    </form>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
