import DashboardLayout from "../../../components/layout/DashboardLayout";
import UnifiedOrderManagement from "../../../components/orders/UnifiedOrderManagement";

export const dynamic = "force-dynamic";

export default function OrdersPage() {
  return (
    <DashboardLayout>
      <UnifiedOrderManagement />
    </DashboardLayout>
  );
}
