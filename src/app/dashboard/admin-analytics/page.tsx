import DashboardLayout from "../../../components/layout/DashboardLayout";
import AdminAnalyticsDashboard from "../../../components/dashboard/AdminAnalyticsDashboard";

export const dynamic = "force-dynamic";

export default function AdminAnalyticsPage() {
  return (
    <DashboardLayout>
      <div className="text-2xl font-bold mb-4">Admin Analytics Dashboard</div>
      <AdminAnalyticsDashboard />
    </DashboardLayout>
  );
}
