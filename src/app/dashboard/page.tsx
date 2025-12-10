
import DashboardLayout from "../../components/layout/DashboardLayout";
import { useAuthGuard } from "@/lib/useAuthGuard";
import { UserRole } from "@/types";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  useAuthGuard([UserRole.ADMIN]);
  return <DashboardLayout />;
}
