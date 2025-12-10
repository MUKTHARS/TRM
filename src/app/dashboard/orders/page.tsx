import DashboardLayout from "../../../components/layout/DashboardLayout";
import OrderManagement from "../../../components/orders/OrderManagement";

export const dynamic = "force-dynamic";

export default function OrdersPage() {
  return (
    <DashboardLayout>
      <div className="text-2xl font-bold mb-4">Order Management</div>
      <OrderManagement />
    </DashboardLayout>
  );
}
