"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/lib/store/auth-store";
import { useTransactionStore } from "@/lib/store/transaction-store";
import AuthGuard from "@/components/layout/AuthGuard";
import BottomNav from "@/components/layout/BottomNav";
import Sidebar from "@/components/layout/Sidebar";
import AddTransactionModal from "@/components/ui/AddTransactionModal";

function AppShell({ children }: { children: React.ReactNode }) {
  const uid = useAuthStore((s) => s.user?.uid);
  const subscribeToTransactions = useTransactionStore(
    (s) => s.subscribeToTransactions
  );
  const unsubscribeFromTransactions = useTransactionStore(
    (s) => s.unsubscribeFromTransactions
  );

  useEffect(() => {
    if (uid) {
      subscribeToTransactions(uid);
    }
    return () => {
      unsubscribeFromTransactions();
    };
  }, [uid, subscribeToTransactions, unsubscribeFromTransactions]);

  return (
    <div className="min-h-screen bg-oat">
      <Sidebar />
      <main className="md:ml-64 pb-20 md:pb-8 min-h-screen">{children}</main>
      <BottomNav />
      <AddTransactionModal />
    </div>
  );
}

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <AppShell>{children}</AppShell>
    </AuthGuard>
  );
}
