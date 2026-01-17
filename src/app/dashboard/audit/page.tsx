import DashboardLayout from "../../../components/layout/DashboardLayout";
import AuditLogs from "../../../components/admin/AuditLogs";

export const dynamic = "force-dynamic";

export default function AuditPage() {
  return (
    <DashboardLayout>
      <AuditLogs />
    </DashboardLayout>
  );
}
