import { requireStudent } from "@/lib/auth";
import { getMatchedJobs } from "@/actions/student/matching/matching-actions";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import JobCard from "@/components/JobCard";

export default async function JobsPage() {
  const student = await requireStudent();
  const jobs = await getMatchedJobs(student.id);

  const top = jobs.filter((j) => j.score >= 70);
  const others = jobs.filter((j) => j.score < 70);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="student" />
      <div className="flex-1">
        <Navbar title="Job Opportunities" userName={student.user.name} userRole="Student" />
        <main className="p-6 space-y-6">
          {jobs.length === 0 ? (
            <div className="bg-white rounded-xl shadow p-8 text-center">
              <p className="text-gray-400">No job matches yet.</p>
              <p className="text-sm text-gray-400 mt-1">
                Upload your resume on the Skill Gap page to generate matches.
              </p>
            </div>
          ) : (
            <>
              {top.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-gray-800 mb-3">
                    🏆 Best Matches ({top.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {top.map((job) => (
                      <JobCard
                        key={job.id}
                        company={job.company}
                        role={job.role}
                        description={job.description}
                        skills={job.skills.map((s) => s.skill.name)}
                        score={job.score}
                      />
                    ))}
                  </div>
                </div>
              )}

              {others.length > 0 && (
                <div>
                  <h2 className="text-lg font-bold text-gray-800 mb-3">
                    📋 Other Opportunities ({others.length})
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {others.map((job) => (
                      <JobCard
                        key={job.id}
                        company={job.company}
                        role={job.role}
                        description={job.description}
                        skills={job.skills.map((s) => s.skill.name)}
                        score={job.score}
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
