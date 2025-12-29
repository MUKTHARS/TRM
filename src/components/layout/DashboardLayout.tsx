import MainLayout from "./main-layout";
import Sidebar from "./Sidebar";

export default function DashboardLayout({ children }: { children?: React.ReactNode }) {
  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <Sidebar />
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-lg border border-emerald-100 p-6 min-h-[600px]">
              {children ? (
                children
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-emerald-800 opacity-60">
                  <div className="text-2xl font-bold mb-2">Welcome to your Dashboard</div>
                  <p>Select an option from the sidebar to get started.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
