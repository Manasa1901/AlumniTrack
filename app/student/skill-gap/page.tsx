import { requireStudent } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import SkillGapClient from "@/components/SkillGapClient";

export default async function SkillGapPage() {
  const student = await requireStudent();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="student" />
      <div className="flex-1">
        <Navbar title="Skill Gap Analysis" userName={student.user.name} userRole="Student" />
        <main className="p-6 max-w-3xl">
          <SkillGapClient studentId={student.id} />
        </main>
      </div>
    </div>
  );
}
