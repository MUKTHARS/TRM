import Sidebar from "./Sidebar";
import { Header } from "./header";

export default function DashboardLayout({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-emerald-50 via-white to-gold-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-8 bg-white/80 rounded-tl-3xl shadow-lg mt-2 mx-2">
          {children ? (
            children
          ) : (
            <>
              <div className="text-2xl font-bold text-emerald-800 mb-4">Welcome to your Dashboard</div>
              <div className="text-gray-700">Dashboard content goes here.</div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
