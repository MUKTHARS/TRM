import DashboardLayout from "../../../components/layout/DashboardLayout";
import AdminAnalyticsDashboard from "../../../components/dashboard/AdminAnalyticsDashboard";

export const dynamic = "force-dynamic";

export default function ReportsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Financial & Administrative Reports</h1>
          <p className="text-gray-500 text-sm mt-1">Detailed analysis of platform performance, revenue, and order metrics.</p>
        </div>
        <AdminAnalyticsDashboard />
      </div>
    </DashboardLayout>
  );
}
