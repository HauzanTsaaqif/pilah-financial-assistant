"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "framer-motion";
import {
  ArrowRightIcon,
  BoltIcon,
  BowlIcon,
  BusIcon,
  CheckIcon,
  CookieIcon,
  GiftIcon,
  HomeIcon,
  MoreIcon,
  PiggyBankIcon,
  ResetIcon,
  WalletIcon,
} from "@/components/icons/UiIcons";
import { SproutIcon } from "@/components/icons/PilahIcons";
import Mascot from "@/components/mascot/Mascot";
import CurrencyInput from "@/components/ui/CurrencyInput";
import { useAuthStore } from "@/lib/store/auth-store";
import { useTransactionStore } from "@/lib/store/transaction-store";
import { useUIStore } from "@/lib/store/ui-store";
import { CATEGORY_NAME, type Category } from "@/lib/budget";
import { formatCurrency } from "@/lib/utils";
import {
  AMOUNT_STEPS,
  EXPENSE_CHIPS,
  INCOME_CHIPS,
  addStep,
  chipFor,
  stepLabel,
  type ChipIcon,
  type QuickChip,
} from "@/lib/quick";

// Motion (Jakub primary, Emil secondary): this flow is used many times a day, so every
// transition is <= 220ms, springs have no bounce, and only transform/opacity/filter animate.
// Bounce is kept for exactly one moment: the "saved" confirmation.
const EASE = [0.32, 0.72, 0, 1] as const; // the iOS sheet curve
const step = {
  initial: { opacity: 0, y: 10, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -6, filter: "blur(4px)" },
  transition: { duration: 0.2, ease: EASE },
};
const tap = { scale: 0.95 };
const tapSpring = { type: "spring", stiffness: 600, damping: 30 } as const;

const vibrate = (ms: number) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* not supported */
  }
};

const CHIP_ICON: Record<ChipIcon, (p: { className?: string }) => React.JSX.Element> = {
  bowl: BowlIcon,
  home: HomeIcon,
  bolt: BoltIcon,
  bus: BusIcon,
  cookie: CookieIcon,
  gift: GiftIcon,
  piggy: PiggyBankIcon,
  wallet: WalletIcon,
  more: MoreIcon,
};
const CAT_TEXT: Record<Category, string> = { needs: "text-sage", wants: "text-terracotta", savings: "text-sage-dark" };

type TxType = "expense" | "income";

export default function QuickAddFlow({ onDone }: { onDone: () => void }) {
  const uid = useAuthStore((s) => s.user?.uid);
  const mascot = useUIStore((s) => s.mascot);
  const addTransactions = useTransactionStore((s) => s.addTransactions);

  const [type, setType] = useState<TxType | null>(null);
  const [amount, setAmount] = useState(0);
  const [counts, setCounts] = useState<Record<number, number>>({});
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState<Category>("needs");
  const [saved, setSaved] = useState<{ amount: number; streak: number | null } | null>(null);
  const [error, setError] = useState("");
  const closeTimer = useRef<number>(0);
  const saving = useRef(false); // a fast double tap must not save twice
  const bump = useAnimationControls();

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const chooseType = (t: TxType) => {
    vibrate(10);
    setType(t);
    setLabel("");
    setCategory("needs");
  };

  const addAmount = (s: number) => {
    vibrate(6);
    setAmount((a) => addStep(a, s));
    setCounts((c) => ({ ...c, [s]: (c[s] ?? 0) + 1 }));
    bump.start({ scale: [1, 1.035, 1], transition: { duration: 0.18, ease: EASE } });
  };

  const resetAmount = () => {
    vibrate(8);
    setAmount(0);
    setCounts({});
  };

  const pickChip = (chip: QuickChip) => {
    vibrate(6);
    if (label.trim().toLowerCase() === chip.label.toLowerCase()) {
      setLabel("");
      return;
    }
    setLabel(chip.label);
    if (chip.category) setCategory(chip.category);
  };

  const save = () => {
    if (!uid || !type || amount <= 0 || saving.current) return;
    const description = label.trim() || (type === "income" ? "Pemasukan" : CATEGORY_NAME[category]);
    saving.current = true;
    try {
      const streak = addTransactions(uid, [
        { type, category: type === "income" ? null : category, amount, description },
      ]);
      vibrate(14);
      setSaved({ amount, streak: streak?.currentStreak ?? null });
      closeTimer.current = window.setTimeout(onDone, 900);
    } catch (e) {
      saving.current = false;
      setError(e instanceof Error ? e.message : "Gagal menyimpan");
    }
  };

  const chips = type === "income" ? INCOME_CHIPS : EXPENSE_CHIPS;
  const activeChip = chipFor(chips, label);
  const canSave = amount > 0;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {saved ? (
        <motion.div
          key="saved"
          {...step}
          onClick={onDone}
          className="flex cursor-pointer flex-col items-center px-4 pb-6 pt-2"
        >
          <Mascot character={mascot} pose="cheer" size={190} follow={false} />
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", duration: 0.45, bounce: 0.35 }}
            className="-mt-2 flex h-11 w-11 items-center justify-center rounded-full bg-sage text-white"
          >
            <CheckIcon className="h-6 w-6" />
          </motion.div>
          <p className="mt-2 text-base font-semibold text-ink">Tercatat</p>
          <p className="text-sm text-ink-light">{formatCurrency(saved.amount)}</p>
          {saved.streak ? (
            <p className="mt-2 flex items-center gap-1.5 rounded-full bg-sage/10 px-3 py-1 text-xs font-medium text-sage-dark">
              <SproutIcon className="h-4 w-4" />
              Streak {saved.streak} hari
            </p>
          ) : null}
        </motion.div>
      ) : type === null ? (
        <motion.div key="type" {...step}>
          <TypeStep onChoose={chooseType} character={mascot} />
        </motion.div>
      ) : (
        <motion.div key="detail" {...step} className="px-4 pb-0">
          {/* header: back + type switch */}
          <div className="flex items-center justify-between py-1">
            <motion.button
              whileTap={tap}
              transition={tapSpring}
              onClick={() => setType(null)}
              aria-label="Kembali"
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-light hover:bg-pebble/60"
            >
              <ArrowRightIcon className="h-5 w-5 [transform:scaleX(-1)]" />
            </motion.button>
            <motion.button
              layout
              whileTap={tap}
              transition={tapSpring}
              onClick={() => chooseType(type === "expense" ? "income" : "expense")}
              aria-label="Ganti jenis transaksi"
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white ${
                type === "expense" ? "bg-terracotta" : "bg-sage"
              }`}
            >
              <ArrowRightIcon className={`h-3.5 w-3.5 ${type === "expense" ? "rotate-90" : "-rotate-90"}`} />
              {type === "expense" ? "Pengeluaran" : "Pemasukan"}
            </motion.button>
            <span className="w-9" />
          </div>

          {/* amount */}
          <motion.div animate={bump} className="mt-2">
            <CurrencyInput
              variant="xl"
              value={amount > 0 ? String(amount) : ""}
              onChange={(d) => {
                setAmount(Number(d) || 0);
                setCounts({});
              }}
              placeholder="0"
              aria-label="Nominal"
              className="py-3 text-3xl font-bold"
            />
          </motion.div>

          <motion.div
            className="mt-3 grid grid-cols-3 gap-2"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.018 } } }}
          >
            {AMOUNT_STEPS.map((s) => {
              const n = counts[s] ?? 0;
              return (
                <motion.button
                  key={s}
                  variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }}
                  whileTap={tap}
                  transition={tapSpring}
                  onClick={() => addAmount(s)}
                  aria-label={`Tambah ${formatCurrency(s)}`}
                  className={`relative rounded-bento-sm border py-3 text-sm font-semibold transition-colors ${
                    n > 0
                      ? "border-sage bg-sage/10 text-sage-dark"
                      : "border-pebble bg-white text-ink hover:bg-pebble/40"
                  }`}
                >
                  +{stepLabel(s)}
                  <AnimatePresence>
                    {n > 0 && (
                      <motion.span
                        key={n}
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 600, damping: 24 }}
                        className="absolute -right-1 -top-1.5 rounded-full bg-sage px-1.5 text-[11px] font-bold leading-[18px] text-white"
                      >
                        ×{n}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </motion.div>

          <div className="mt-2 flex h-8 justify-end">
            <AnimatePresence>
              {amount > 0 && (
                <motion.button
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={{ duration: 0.15, ease: EASE }}
                  whileTap={tap}
                  onClick={resetAmount}
                  className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink-light hover:bg-pebble/60"
                >
                  <ResetIcon className="h-3.5 w-3.5" />
                  Reset ke nol
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* description */}
          <p className="mb-1.5 text-xs font-medium text-ink-light">Untuk apa?</p>
          <motion.div
            key={type}
            className="flex flex-wrap gap-2"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.018 } } }}
          >
            {chips.map((chip) => {
              const Icon = CHIP_ICON[chip.icon];
              const on = activeChip?.label === chip.label;
              return (
                <motion.button
                  key={chip.label}
                  variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }}
                  whileTap={tap}
                  transition={tapSpring}
                  onClick={() => pickChip(chip)}
                  aria-pressed={on}
                  className={`flex items-center gap-1.5 rounded-full border py-1.5 pl-2 pr-3 text-sm font-medium transition-colors ${
                    on
                      ? type === "expense"
                        ? "border-terracotta bg-terracotta text-white"
                        : "border-sage bg-sage text-white"
                      : "border-pebble bg-white text-ink hover:bg-pebble/40"
                  }`}
                >
                  <Icon className={`h-5 w-5 ${on ? "text-white" : chip.category ? CAT_TEXT[chip.category] : "text-sage"}`} />
                  {chip.label}
                </motion.button>
              );
            })}
          </motion.div>

          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && save()}
            maxLength={80}
            placeholder="Atau tulis sendiri (opsional)"
            className="mt-3 w-full rounded-bento-sm border border-pebble bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-light/50 transition-colors focus:border-sage focus:outline-none"
          />

          {type === "expense" && (
            <div className="mt-3">
              <p className="mb-1.5 text-xs font-medium text-ink-light">Masuk ke pos</p>
              <div className="relative flex rounded-bento-sm bg-pebble/60 p-1">
                {(["needs", "wants", "savings"] as const).map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategory(c)}
                    aria-pressed={category === c}
                    className={`relative z-10 flex-1 rounded-[10px] py-2 text-xs font-semibold transition-colors ${
                      category === c ? "text-ink" : "text-ink-light"
                    }`}
                  >
                    {category === c && (
                      <motion.span
                        layoutId="quick-category"
                        transition={{ type: "spring", duration: 0.28, bounce: 0 }}
                        className="absolute inset-0 -z-10 rounded-[10px] bg-white shadow-sm"
                      />
                    )}
                    {CATEGORY_NAME[c]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && <p className="mt-2 text-xs text-danger">{error}</p>}

          <div className="sticky bottom-0 -mx-4 mt-4 bg-oat px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
            <motion.button
              whileTap={canSave ? { scale: 0.98 } : undefined}
              transition={tapSpring}
              disabled={!canSave}
              onClick={save}
              className="w-full rounded-bento-sm bg-sage py-3.5 text-sm font-semibold text-white transition-colors hover:bg-sage-dark disabled:bg-pebble disabled:text-ink-light"
            >
              {canSave ? `Simpan ${formatCurrency(amount)}` : "Isi nominal dulu"}
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Step 1: drag the coin up for income, down for spending (or tap a zone).
 * The drag uses motion values only (no React state per frame), a velocity-aware threshold
 * so a short flick works, and snaps back when released early.
 */
function TypeStep({
  onChoose,
  character,
}: {
  onChoose: (t: TxType) => void;
  character: "pria" | "wanita";
}) {
  const y = useMotionValue(0);
  const incomeGlow = useTransform(y, [-110, 0], [0.75, 0]);
  const expenseGlow = useTransform(y, [0, 110], [0, 0.75]);
  const incomeScale = useTransform(y, [-110, 0], [1.08, 1]);
  const expenseScale = useTransform(y, [0, 110], [1, 1.08]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y <= -64 || info.velocity.y <= -500) onChoose("income");
    else if (info.offset.y >= 64 || info.velocity.y >= 500) onChoose("expense");
  };

  return (
    <div className="px-4 pb-6">
      <p className="mb-2 text-center text-sm text-ink-light">
        Geser koin ke atas untuk <b className="text-sage-dark">pemasukan</b>, ke bawah untuk{" "}
        <b className="text-terracotta-dark">pengeluaran</b>
      </p>
      <div
        role="group"
        aria-label="Pilih jenis transaksi"
        className="relative h-[310px] touch-none select-none overflow-hidden rounded-bento-lg border border-pebble bg-white"
      >
        <button
          onClick={() => onChoose("income")}
          className="absolute inset-x-0 top-0 flex h-[104px] flex-col items-center justify-start gap-0.5 pt-4 text-sage-dark"
        >
          <motion.span style={{ opacity: incomeGlow }} className="absolute inset-0 bg-sage/25" />
          <motion.span style={{ scale: incomeScale }} className="relative flex flex-col items-center">
            <ArrowRightIcon className="h-6 w-6 -rotate-90" />
            <span className="text-sm font-semibold">Pemasukan</span>
          </motion.span>
        </button>

        <button
          onClick={() => onChoose("expense")}
          className="absolute inset-x-0 bottom-0 flex h-[104px] flex-col items-center justify-end gap-0.5 pb-4 text-terracotta-dark"
        >
          <motion.span style={{ opacity: expenseGlow }} className="absolute inset-0 bg-terracotta/25" />
          <motion.span style={{ scale: expenseScale }} className="relative flex flex-col items-center">
            <span className="text-sm font-semibold">Pengeluaran</span>
            <ArrowRightIcon className="h-6 w-6 rotate-90" />
          </motion.span>
        </button>

        <div className="pointer-events-none absolute inset-x-8 top-1/2 h-px -translate-y-1/2 bg-pebble/70" />

        <motion.div
          drag="y"
          dragConstraints={{ top: -118, bottom: 118 }}
          dragElastic={0.18}
          dragMomentum={false}
          dragSnapToOrigin
          onDragEnd={onDragEnd}
          whileTap={{ scale: 0.97 }}
          style={{ y }}
          className="absolute left-1/2 top-1/2 z-10 -ml-[46px] -mt-[46px] h-[92px] w-[92px] cursor-grab rounded-full bg-white p-1 shadow-[0_0_0_1px_rgba(44,51,41,0.06),0_6px_16px_-4px_rgba(44,51,41,0.28)] active:cursor-grabbing"
        >
          <span className="block h-full w-full overflow-hidden rounded-full bg-sage/10">
            <Mascot character={character} avatar pose="calm" size={84} follow={false} />
          </span>
        </motion.div>
      </div>
    </div>
  );
}
