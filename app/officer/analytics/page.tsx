import { requireOfficer } from "@/lib/auth";
import { getAnalyticsData } from "@/actions/officer/officer-actions";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";
import AnalyticsCharts from "@/components/AnalyticsCharts";

export default async function AnalyticsPage() {
  const user = await requireOfficer();
  const data = await getAnalyticsData();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="officer" />
      <div className="flex-1">
        <Navbar title="Analytics" userName={user.name} userRole="Officer" />
        <main className="p-6">
          <AnalyticsCharts {...data} />
        </main>
      </div>
    </div>
  );
}
