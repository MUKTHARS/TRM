import DashboardLayout from "../../../components/layout/DashboardLayout";

export const dynamic = "force-dynamic";

export default function QuotesPage() {
  return (
    <DashboardLayout>
      <div className="text-2xl font-bold mb-4">Quotes Management</div>
      <div className="bg-white p-6 rounded shadow">Quotes management functionality will be implemented here.</div>
    </DashboardLayout>
  );
}
