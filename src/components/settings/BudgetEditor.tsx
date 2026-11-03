"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { WalletIcon } from "@/components/icons/UiIcons";
import CurrencyInput from "@/components/ui/CurrencyInput";
import RatioSliders from "@/components/ui/RatioSliders";
import { isValidRatios, type Ratios } from "@/lib/budget";
import { saveBudget } from "@/lib/firestore/budget";
import { useAuthStore } from "@/lib/store/auth-store";
import { useToastStore } from "@/lib/store/toast-store";

const sameRatios = (a: Ratios, b: Ratios) => a.needs === b.needs && a.wants === b.wants && a.savings === b.savings;

/** Edit the monthly income and the 50/30/20 split after onboarding. */
export default function BudgetEditor() {
  const uid = useAuthStore((s) => s.user?.uid);
  const profile = useAuthStore((s) => s.profile);
  const patchProfile = useAuthStore((s) => s.patchProfile);
  const push = useToastStore((s) => s.push);

  const [income, setIncome] = useState(String(profile?.baseIncome ?? ""));
  const [ratios, setRatios] = useState<Ratios>(profile?.ratios ?? { needs: 50, wants: 30, savings: 20 });
  const [error, setError] = useState("");

  const savedIncome = profile?.baseIncome ?? 0;
  const savedRatios = profile?.ratios;
  const numIncome = parseInt(income || "0", 10) || 0;
  const dirty = !!savedRatios && (numIncome !== savedIncome || !sameRatios(ratios, savedRatios));

  // follow the saved values (e.g. a fresh copy from the server) while nothing is being edited
  const ratiosSig = savedRatios ? `${savedRatios.needs}/${savedRatios.wants}/${savedRatios.savings}` : "";
  useEffect(() => {
    if (!dirty && savedRatios) {
      setIncome(String(savedIncome));
      setRatios(savedRatios);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedIncome, ratiosSig]);

  if (!profile || !uid) return null;

  const reset = () => {
    setIncome(String(savedIncome));
    setRatios(profile.ratios);
    setError("");
  };

  const save = () => {
    if (!numIncome) {
      setError("Pemasukan harus diisi");
      return;
    }
    if (!isValidRatios(ratios)) {
      setError("Total porsi harus 100%");
      return;
    }
    setError("");
    // instant in the app; the cloud write follows (and is queued while offline)
    saveBudget(uid, { baseIncome: numIncome, ratios }).catch(() =>
      push("Perubahan belum tersimpan di cloud. Coba lagi nanti.", "warn", 4000)
    );
    patchProfile({ baseIncome: numIncome, ratios });
    push("Anggaran diperbarui");
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-bento-lg border border-pebble/50 bg-white/80 p-6"
    >
      <div className="mb-1 flex items-center gap-2">
        <WalletIcon className="h-5 w-5 text-sage" />
        <h2 className="text-sm font-semibold text-ink">Anggaran bulanan</h2>
      </div>
      <p className="mb-5 text-xs text-ink-light">
        Berlaku untuk bulan ini dan seterusnya. Rekap bulan-bulan lalu tidak berubah.
      </p>

      <label className="mb-1.5 block text-xs font-medium text-ink-light">Pemasukan bulanan</label>
      <CurrencyInput
        value={income}
        onChange={setIncome}
        placeholder="0"
        aria-label="Pemasukan bulanan"
        className="py-3 text-lg font-semibold"
      />

      <div className="mt-6">
        <RatioSliders ratios={ratios} income={numIncome} onChange={setRatios} />
      </div>

      {error && <p className="mt-3 text-xs text-danger">{error}</p>}

      <div className="mt-5 flex gap-2">
        <button
          onClick={reset}
          disabled={!dirty}
          className="rounded-bento-sm border border-pebble bg-white px-4 py-2.5 text-sm font-medium text-ink-light transition-colors hover:bg-pebble/50 disabled:opacity-40"
        >
          Batal
        </button>
        <motion.button
          whileTap={dirty ? { scale: 0.98 } : undefined}
          onClick={save}
          disabled={!dirty}
          className="flex-1 rounded-bento-sm bg-sage py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sage-dark disabled:bg-pebble disabled:text-ink-light"
        >
          Simpan perubahan
        </motion.button>
      </div>
    </motion.section>
  );
}
