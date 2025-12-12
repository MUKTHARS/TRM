import DashboardLayout from "../../../components/layout/DashboardLayout";
import InventoryManagement from "../../../components/inventory/InventoryManagement";

export const dynamic = "force-dynamic";

export default function InventoryPage() {
  return (
    <DashboardLayout>
      <div className="text-2xl font-bold mb-4">Inventory Management</div>
      <InventoryManagement />
    </DashboardLayout>
  );
}
