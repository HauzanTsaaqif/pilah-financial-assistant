"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRightIcon, BarChartIcon, LeafIcon, ShieldIcon, SmartphoneIcon, SparklesIcon } from "@/components/icons/UiIcons";
import { useAuthStore } from "@/lib/store/auth-store";
import { SproutIcon } from "@/components/icons/PilahIcons";

export default function LandingPage() {
  const router = useRouter();
  const { user, isOnboarded, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading) {
      if (user && isOnboarded) {
        router.push("/dashboard");
      }
    }
  }, [user, isOnboarded, isLoading, router]);

  const handleGetStarted = () => {
    if (user) {
      router.push("/onboarding");
    } else {
      router.push("/login");
    }
  };

  return (
    <div className="min-h-screen bg-oat">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-oat/80 backdrop-blur-md border-b border-pebble/50">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-sage rounded-lg flex items-center justify-center">
              <LeafIcon className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-ink">Pilah</span>
          </div>
          <button
            onClick={() => router.push("/login")}
            className="px-5 py-2 bg-sage text-white rounded-bento-sm text-sm font-medium hover:bg-sage-dark transition-colors"
          >
            Masuk
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-sage/10 rounded-full text-sage text-xs font-medium mb-6">
                <SparklesIcon className="w-3.5 h-3.5" />
                Slow-Living Finance
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-ink leading-tight mb-4">
                Pilah uangmu,
                <br />
                <span className="text-sage">tenangkan pikiranmu.</span>
              </h1>
              <p className="text-base md:text-lg text-ink-light leading-relaxed mb-8">
                Asisten keuangan yang membantu kamu melacak pengeluaran dengan
                pendekatan aturan 50/30/20. Tanpa stres, tanpa ribet.
              </p>
              <button
                onClick={handleGetStarted}
                className="inline-flex items-center gap-2 px-6 py-3 bg-sage text-white rounded-bento-sm font-medium hover:bg-sage-dark transition-colors shadow-lg shadow-sage/20"
              >
                Mulai Sekarang
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="bg-white/60 rounded-bento-lg p-8 border border-pebble/50 shadow-sm">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-ink">Ringkasan Bulan Ini</span>
                    <span className="text-xs text-sage font-medium">50/30/20</span>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs text-ink-light mb-1">
                        <span>Kebutuhan (50%)</span>
                        <span>Rp 2.500.000</span>
                      </div>
                      <div className="h-2 bg-pebble rounded-full overflow-hidden">
                        <div className="h-full w-3/4 bg-sage rounded-full" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-ink-light mb-1">
                        <span>Keinginan (30%)</span>
                        <span>Rp 1.200.000</span>
                      </div>
                      <div className="h-2 bg-pebble rounded-full overflow-hidden">
                        <div className="h-full w-2/4 bg-terracotta rounded-full" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-ink-light mb-1">
                        <span>Tabungan (20%)</span>
                        <span>Rp 1.000.000</span>
                      </div>
                      <div className="h-2 bg-pebble rounded-full overflow-hidden">
                        <div className="h-full w-1/3 bg-sage rounded-full" />
                      </div>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-pebble">
                    <p className="text-xs text-ink-light italic text-center">
                      "Kamu berhemat dengan baik hari ini"{" "}
                      <SproutIcon className="inline-block w-5 h-5 align-[-0.3em]" />
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white/40">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-ink mb-3">
              Kelola Keuangan dengan Tenang
            </h2>
            <p className="text-ink-light max-w-lg mx-auto">
              Semua fitur dirancang untuk meminimalisir stres dan kelelahan kognitif.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: BarChartIcon,
                title: "Aturan 50/30/20",
                desc: "Sistem otomatis membagi pemasukanmu ke 3 kategori: Kebutuhan, Keinginan, dan Tabungan.",
              },
              {
                icon: SparklesIcon,
                title: "Input Cepat & Manual",
                desc: "Catat transaksi dengan mode Quick Command atau Manual. Pilih yang paling nyaman.",
              },
              {
                icon: ShieldIcon,
                title: "Privasi & Offline",
                desc: "Data tersimpan aman di Firebase. Bisa diakses offline dengan cache lokal.",
              },
              {
                icon: SmartphoneIcon,
                title: "PWA Siap Pakai",
                desc: "Install di HP seperti aplikasi native. Ringan, cepat, tanpa hambatan.",
              },
              {
                icon: LeafIcon,
                title: "Gamifikasi Menenangkan",
                desc: "Dapatkan Zen Score dan streak harian. Tanpa tekanan, hanya motivasi.",
              },
              {
                icon: BarChartIcon,
                title: "Insight Bulanan",
                desc: "Rangkuman AI di akhir bulan dengan saran spesifik yang bisa ditindaklanjuti.",
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white/60 rounded-bento p-6 border border-pebble/50 hover:shadow-sm transition-shadow"
              >
                <div className="w-10 h-10 bg-sage/10 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-sage" />
                </div>
                <h3 className="text-base font-semibold text-ink mb-2">{feature.title}</h3>
                <p className="text-sm text-ink-light leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl md:text-3xl font-bold text-ink mb-4">
              Siap Mulai Perjalanan Finansial?
            </h2>
            <p className="text-ink-light mb-8 max-w-md mx-auto">
              Ribuan pengguna sudah merasakan ketenangan dengan Pilah. Mulai sekarang, gratis.
            </p>
            <button
              onClick={handleGetStarted}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-sage text-white rounded-bento-sm font-medium hover:bg-sage-dark transition-colors shadow-lg shadow-sage/20"
            >
              Mulai Sekarang
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-pebble">
        <div className="max-w-5xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <LeafIcon className="w-4 h-4 text-sage" />
            <span className="text-sm font-semibold text-ink">Pilah</span>
          </div>
          <p className="text-xs text-ink-light">
            &copy; {new Date().getFullYear()} Pilah. Tenangkan pikiranmu, pilah uangmu.
          </p>
        </div>
      </footer>
    </div>
  );
}
