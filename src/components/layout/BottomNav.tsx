"use client";

import { usePathname, useRouter } from "next/navigation";
import { HistoryIcon, HomeIcon, PlusIcon, UserIcon } from "@/components/icons/UiIcons";
import { useUIStore } from "@/lib/store/ui-store";

const navItems = [
  { href: "/dashboard", label: "Home", icon: HomeIcon },
  { href: "/history", label: "Riwayat", icon: HistoryIcon },
  { href: "#add", label: "Tambah", icon: PlusIcon, isAdd: true },
  { href: "/profile", label: "Profil", icon: UserIcon },
];

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { openAddModal } = useUIStore();

  const handleClick = (item: (typeof navItems)[0]) => {
    if (item.isAdd) {
      openAddModal();
    } else {
      router.push(item.href);
    }
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden safe-bottom">
      <div className="bg-white/90 backdrop-blur-lg border-t border-pebble">
        <div className="flex items-center justify-around py-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            if (item.isAdd) {
              return (
                <button
                  key={item.label}
                  onClick={() => handleClick(item)}
                  className="flex flex-col items-center gap-0.5 px-4 py-1.5 -mt-4"
                >
                  <div className="w-12 h-12 bg-sage rounded-full flex items-center justify-center shadow-lg shadow-sage/30">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-[10px] text-ink-light font-medium">
                    {item.label}
                  </span>
                </button>
              );
            }

            return (
              <button
                key={item.label}
                onClick={() => handleClick(item)}
                className={`flex flex-col items-center gap-0.5 px-4 py-1.5 transition-colors ${
                  isActive ? "text-sage" : "text-ink-light"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
