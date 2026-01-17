import DashboardLayout from "../../../components/layout/DashboardLayout";
import CommunicationLogs from "../../../components/admin/CommunicationLogs";

export const dynamic = "force-dynamic";

export default function CommunicationsPage() {
  return (
    <DashboardLayout>
      <CommunicationLogs />
    </DashboardLayout>
  );
}
