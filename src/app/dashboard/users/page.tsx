import DashboardLayout from "../../../components/layout/DashboardLayout";
import UserManagement from "../../../components/users/UserManagement";

export const dynamic = "force-dynamic";

export default function UsersPage() {
  return (
    <DashboardLayout>
      <UserManagement />
    </DashboardLayout>
  );
}
