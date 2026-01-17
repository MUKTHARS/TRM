import MainLayout from "./main-layout";
import Sidebar from "./Sidebar";

export default function DashboardLayout({ children }: { children?: React.ReactNode }) {
  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50/50">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar */}
            <aside className="w-full lg:w-72 flex-shrink-0">
              <div className="sticky top-24">
                <Sidebar />
              </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 min-w-0">
              <div className="animate-in fade-in duration-500 slide-in-from-bottom-4">
                {children ? (
                  children
                ) : (
                  <div className="flex flex-col items-center justify-center min-h-[600px] bg-white rounded-2xl shadow-sm border border-emerald-100/60 p-8 text-center">
                    <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4">
                      <div className="w-8 h-8 rounded-full bg-emerald-200 animate-pulse" />
                    </div>
                    <h2 className="text-xl font-bold text-emerald-900 mb-2">Welcome to your Dashboard</h2>
                    <p className="text-emerald-600/80 max-w-sm">
                      Select an option from the sidebar to manage your store, orders, and users.
                    </p>
                  </div>
                )}
              </div>
            </main>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
