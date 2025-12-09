
import DashboardLayout from "../../components/layout/DashboardLayout";
import { useAuthGuard } from "@/lib/useAuthGuard";
import { UserRole } from "@/types";

export default function DashboardPage() {
  useAuthGuard([UserRole.ADMIN]);
  return <DashboardLayout />;
}
