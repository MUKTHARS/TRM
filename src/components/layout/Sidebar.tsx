import { useAuthStore } from "../../store/auth";

const adminLinks = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Order Management", href: "/dashboard/orders" },
  { label: "Inventory Management", href: "/dashboard/inventory" },
  { label: "Quotes Management", href: "/dashboard/quotes" },
  { label: "User Management", href: "/dashboard/users" },
  { label: "Reports", href: "/dashboard/reports" },
];

export default function Sidebar() {
  const { user } = useAuthStore();
  // For now, only admin role is handled
  const links = user?.roles?.includes("admin" as any) ? adminLinks : [];

  return (
    <aside className="w-64 bg-gradient-to-b from-emerald-50 to-white shadow-lg h-full flex flex-col border-r border-emerald-100">
      <div className="p-6 font-bold text-2xl text-emerald-800 border-b border-emerald-100 tracking-tight font-serif flex items-center gap-2">
        <span className="material-icons text-gold-500">dashboard</span>
        Gold WebApp
      </div>
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-emerald-800 font-medium hover:bg-emerald-50 transition-colors duration-200 group"
              >
                <span className="material-icons text-emerald-400 group-hover:text-emerald-600">chevron_right</span>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
