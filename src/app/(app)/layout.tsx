"use client";

import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { useAuthStore } from "@/lib/store/auth-store";
import { useTransactionStore } from "@/lib/store/transaction-store";
import { useUIStore } from "@/lib/store/ui-store";
import { useBackgroundSync } from "@/lib/hooks/useBackgroundSync";
import { monthKey } from "@/lib/dates";
import AuthGuard from "@/components/layout/AuthGuard";
import BottomNav from "@/components/layout/BottomNav";
import Sidebar from "@/components/layout/Sidebar";
import SyncBanner from "@/components/layout/SyncBanner";
import ToastHost from "@/components/layout/ToastHost";
import AddTransactionModal from "@/components/ui/AddTransactionModal";

function AppShell({ children }: { children: React.ReactNode }) {
  const uid = useAuthStore((s) => s.user?.uid);
  const subscribeToTransactions = useTransactionStore(
    (s) => s.subscribeToTransactions
  );
  const unsubscribeFromTransactions = useTransactionStore(
    (s) => s.unsubscribeFromTransactions
  );

  // The listener covers one calendar month. If the app stays open past midnight on the 1st,
  // switch to the new month the next time the tab is shown.
  const [month, setMonth] = useState(monthKey);
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") setMonth(monthKey());
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  useEffect(() => {
    if (uid) {
      subscribeToTransactions(uid);
    }
    return () => {
      unsubscribeFromTransactions();
    };
  }, [uid, month, subscribeToTransactions, unsubscribeFromTransactions]);

  useBackgroundSync();

  // The installed app's "Catat transaksi" shortcut opens /dashboard?catat=1: open quick add at once.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("catat")) {
      useUIStore.getState().openAddModal();
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  return (
    // reducedMotion="user": transform and layout animations switch off for people who ask for it
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-oat">
        <Sidebar />
        <main className="md:ml-64 pb-20 md:pb-8 min-h-screen">{children}</main>
        <BottomNav />
        <AddTransactionModal />
        <SyncBanner />
        <ToastHost />
      </div>
    </MotionConfig>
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
