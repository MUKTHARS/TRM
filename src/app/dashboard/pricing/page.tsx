import DashboardLayout from '../../../components/layout/DashboardLayout';
import PricingManagement from '../../../components/pricing/PricingManagement';

export const dynamic = 'force-dynamic';

export default function PricingPage() {
    return (
        <DashboardLayout>
            <PricingManagement />
        </DashboardLayout>
    );
}
