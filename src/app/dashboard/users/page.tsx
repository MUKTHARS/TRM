import DashboardLayout from "../../../components/layout/DashboardLayout";
import UserManagement from "../../../components/users/UserManagement";

export const dynamic = "force-dynamic";

export default function UsersPage() {
  return (
    <DashboardLayout>
      <div className="text-2xl font-bold mb-4">User Management</div>
      <UserManagement />
    </DashboardLayout>
  );
}
