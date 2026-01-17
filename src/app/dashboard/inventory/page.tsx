import DashboardLayout from "../../../components/layout/DashboardLayout";
import InventoryManagement from "../../../components/inventory/InventoryManagement";

export const dynamic = "force-dynamic";

export default function InventoryPage() {
  return (
    <DashboardLayout>
      <InventoryManagement />
    </DashboardLayout>
  );
}
