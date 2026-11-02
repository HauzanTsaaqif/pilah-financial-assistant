"use client";

import { usePathname, useRouter } from "next/navigation";
import { HistoryIcon, HomeIcon, LeafIcon, LogOutIcon, PlusIcon, UserIcon } from "@/components/icons/UiIcons";
import { useUIStore } from "@/lib/store/ui-store";
import { useAuthStore } from "@/lib/store/auth-store";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: HomeIcon },
  { href: "/history", label: "Riwayat", icon: HistoryIcon },
  { href: "/profile", label: "Profil", icon: UserIcon },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { openAddModal } = useUIStore();
  const { logout, user } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 z-40 bg-white/80 backdrop-blur-lg border-r border-pebble">
      {/* Logo */}
      <div className="p-6 border-b border-pebble">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-sage rounded-lg flex items-center justify-center">
            <LeafIcon className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold text-ink">Pilah</span>
        </div>
        {user && (
          <p className="text-xs text-ink-light mt-1 truncate">{user.displayName || user.email}</p>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <button
              key={item.href}
              onClick={() => router.push(item.href)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-bento-sm text-sm font-medium transition-all ${
                isActive
                  ? "bg-sage/10 text-sage"
                  : "text-ink-light hover:bg-pebble/50 hover:text-ink"
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </button>
          );
        })}

        {/* Add Transaction Button */}
        <button
          onClick={() => openAddModal()}
          className="w-full flex items-center gap-3 px-4 py-2.5 mt-4 bg-sage text-white rounded-bento-sm text-sm font-medium hover:bg-sage-dark transition-colors"
        >
          <PlusIcon className="w-5 h-5" />
          Catat Transaksi
        </button>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-pebble">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-bento-sm text-sm font-medium text-ink-light hover:bg-danger/10 hover:text-danger transition-colors"
        >
          <LogOutIcon className="w-5 h-5" />
          Keluar
        </button>
      </div>
    </aside>
  );
}
