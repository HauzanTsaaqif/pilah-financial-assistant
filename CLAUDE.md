# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # next dev
npm run build    # next build (also type-checks)
npm run start    # serve the production build
npm run lint     # next lint
```

`next dev` and `next build` both write `.next`. Never run `npm run build` while `npm run dev` is running: the dev server then fails with `MODULE_NOT_FOUND` on `_document.js` or `Cannot read properties of undefined (reading '/_app')` and every page returns 500. Fix: stop the dev server, delete `.next`, start it again.

There is no test runner, no ESLint config file and no git repository yet. Verify changes with `npm run build` (type errors) and by running the app in a mobile-width viewport.

Product spec lives in `Perencanaan Proyek Pilah.md` (PRD, in Indonesian). Treat it as the intent, not as a description of what is implemented; see "Spec vs. reality" below. UI copy is in Indonesian.

## What this is

Pilah is a mobile-first PWA for personal budgeting with the 50/30/20 rule (Kebutuhan / Keinginan / Tabungan). Stack: Next.js 15 App Router, React 19, Tailwind CSS v4, Zustand, Firebase (Auth with Google popup + Firestore), Framer Motion, date-fns (id locale), Zod + React Hook Form (installed; the forms currently use plain `useState`).

## Money flow (spans several files)

1. **Login** (`app/login`) -> `auth-store.login()` signs in with Google, then reads `users/{uid}`. A missing doc means not onboarded.
2. **Onboarding** (`app/onboarding`) writes `users/{uid}` once via `setDoc`: `baseIncome`, `ratios {needs,wants,savings}` (must sum to 100), and a `gamification` object (`currentStreak`, `lastEntryDate`, `zenScore`).
3. **App layout** (`app/(app)/layout.tsx`, a route group shared by `/dashboard`, `/history`, `/profile`) wraps pages in `AuthGuard` and subscribes `transaction-store` to `users/{uid}/transactions` with `onSnapshot`. The query is limited to the **current calendar month** (`getCurrentMonthRange`) and ordered by `date desc`. Every page reads from this single store.
4. **Adding data** (`AddTransactionModal`, opened through `ui-store`) has two modes, both client-side:
   - Manual: type, category, amount, optional description.
   - Quick: `parseQuickCommand` in `lib/utils/index.ts` splits on commas and matches three regexes (`keluar <kategori> <nominal> <desc>`, `masuk <nominal> <desc>`, `<kategori> <nominal> <desc>`). Amounts are integer rupiah and entries that match nothing are silently dropped.
5. **Derived numbers are computed on the fly in the dashboard, not stored:**
   - Budget per category = `calcBudgetAllocation(baseIncome, ratios)`.
   - Spent = sum of `type === "expense"` transactions per category. **Savings is modeled as an expense category** that spends against the savings budget. Income transactions have `category: null` and do **not** change the budget; the budget always comes from `profile.baseIncome`.
   - `calcZenScore` only penalizes overspending needs or wants (100 minus a third of the total percent over budget). Underspending, saving more than planned, or an empty month never lowers it.

Amount fields use `components/ui/CurrencyInput.tsx`: the box shows `1.500.000` but its value (and what is stored and parsed with `parseInt`) is the plain digit string, capped at 13 digits with leading zeros stripped. Quick commands accept dotted amounts (`keluar kebutuhan 15.000 makan`) and the modal previews the parsed entries with formatted rupiah.

Transaction shape: `{ type: "expense"|"income", category: "needs"|"wants"|"savings"|null, amount, description, date, createdAt }`, all Firestore `Timestamp`s. Security rules (`firestore.rules`) lock everything under `users/{uid}/**` to that uid.

## Architecture notes

- **Firebase client** (`lib/firebase/client.ts`) initializes only when `window` exists, so `auth`/`db` are `undefined` on the server. Callers use `db!`; keep Firebase access inside client components or effects. IndexedDB persistence is enabled for offline use.
- **Firebase Admin** (`lib/firebase/admin.ts`) is server-only and reads `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY`. The private key has `\n` unescaped at load. Admin bypasses security rules.
- **Server routes:** `GET /api/export` (CSV of a user's transactions via Admin, with optional `startDate`/`endDate`) and `POST /api/monthly-insights` (Groq call for 1-2 tips; falls back to canned text without `GROQ_API_KEY`).
- **Styling:** Tailwind v4 with design tokens in `app/globals.css` under `@theme` (there is no `tailwind.config.ts`). Use the tokens: `bg-oat`, `text-ink`, `text-ink-light`, `sage`, `terracotta`, `pebble`, `rounded-bento` / `-sm` / `-lg`. Category colors are also hard-coded as hex in `dashboard/page.tsx`, `ZenScore.tsx` and `BudgetProgressBar`.
- **Layout:** `BottomNav` on mobile, `Sidebar` at `md:` and up (`main` uses `md:ml-64 pb-20`). Pages use `max-w-5xl mx-auto` and a bento grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`). Safe-area helpers are `safe-top` and `safe-bottom`.
- **Animation:** Framer Motion springs, for example the modal bottom sheet in `AddTransactionModal` and the SVG ring in `ZenScore`. Only two CSS keyframes exist (`float`, `pulse-soft`). The PRD calls for slow, calm motion (0.3-0.5s).

## Icons

No emoji and no icon library (`lucide-react` was removed). Every icon is a flat SVG drawn from the Duolingo kit's rounded shapes in the Pilah palette:
- `components/icons/UiIcons.tsx` (generated, 24 grid): navigation, categories, actions and feature icons. The body uses `currentColor` (colour it with `text-*`), details are white, accents terracotta. Directional variants reuse `ArrowRightIcon` with a rotate/flip class (`-rotate-45`, `[transform:scaleX(-1)]`).
- `components/icons/PilahIcons.tsx` (generated, 40 grid): `WaveIcon` (swings around the wrist) and `SproutIcon`.

Both files come from generator scripts built on the `duolingo-character-style` skill kit; the scripts currently live only in a session scratchpad, so recreate them to add or change icons rather than hand-editing a single path. Keep emoji out of strings returned by `lib/utils` and the API routes too.

## Mascot

Two characters (`pria`, `wanita`) in the Duolingo flat style, five poses (`wave`, `cheer`, `thumbs`, `calm`, `gentle`). `components/mascot/mascot-data.ts` is **generated static SVG markup**; do not edit it by hand. Regenerate it from the `duolingo-character-style` skill's `reference/kit.mjs` (palette, poses and animated groups are defined in the generator, which currently lives only in the session scratchpad: recreate it if the characters change). `Mascot.tsx` just injects the markup.

Animation is pure CSS in `globals.css` (`.mascot-live`, `m-*` keyframes), transform/opacity only. Animated SVG groups are nested as `translate(pivot) > .m-class > translate(-pivot)`, so the default SVG `transform-origin` (user-space 0,0) is the pivot; keep that structure when adding motion. Rest state lives in the markup (the blink lid has `transform="scale(1 0)"`), so eyes stay visible without CSS or under `prefers-reduced-motion`. Head and eyes follow the mouse through one shared tracker, `mascot-tracker.ts` (one passive `pointermove` listener, rAF-batched inline `style.transform` writes on `.m-head` / `.m-pupil`, cached rects, off-screen mascots skipped, CSS transition for smoothing). Idle motion sits on the *outer* groups (`.m-idle` sway, `.m-glance`) so a CSS animation and the tracker's inline transform never share an element; while the mouse moves, `.is-tracking` switches the idle animations off. React can swap the SVG innerHTML (hydration, pose change), so the tracker re-queries its groups when they are detached. Do not use CSS variables for this: an inherited variable change recalculates styles for every descendant.

Both the CSS animations and the tracker are off under `prefers-reduced-motion: reduce` (Windows: Settings > Accessibility > Visual effects > Animation effects). On a machine with that OS setting off, the mascots are static by design. The tracker is also off without a hovering fine pointer (touch).

The chosen character persists in `ui-store` (`mascot`, localStorage key `pilah-ui`) and is picked on the profile page. The dashboard picks the pose from the Zen Score (`wave` while the month has no transactions).

## Spec vs. reality (verify before relying on the PRD)

These are known gaps. Check the code before assuming a feature exists:

- **Auth wiring:** `AuthProvider` (root layout) starts the single `onAuthStateChanged` listener via `checkAuth()`, which is idempotent. `AuthGuard` in `app/(app)/layout.tsx` redirects unauthenticated or non-onboarded users. New authenticated pages go inside the `(app)` group so they get the nav, guard and transaction subscription.
- **Streak / Zen Score are never persisted.** There is no `updateUserGamification`, and `currentStreak` stays 0. The plant-growth animation and `monthly_summaries` writes do not exist. The streak "🌱" is an emoji.
- **`/api/export` requires a Firebase ID token** (`Authorization: Bearer <token>`); the uid comes from `adminAuth.verifyIdToken`, never from the query. It takes ISO `startDate`/`endDate`, and the history page's Export button downloads the current month. Any new route that reads user data through Admin must follow the same pattern, since Admin bypasses security rules. `/api/monthly-insights` is not called from the client and has no auth, and its Groq model id (`mixtral-8x7b-32768`) is likely retired.
- **PWA has a manifest but no service worker.** `next-pwa` is a dependency but is not used in `next.config.ts`, so there is no offline shell. Icons are in `public/icons/` (192/512, resized from `assets/icon_round_transparant.png`).
- **Mascot:** none exists yet. Only the two images in `assets/` (icon, splash).
- `addTransaction` sets the store `error` and rethrows, so the modal's `catch` shows "Gagal menyimpan transaksi". The other store mutations still swallow errors.

## Secrets

`pilah-app-firebase-key.json` (service account) and `pwa-project-firebase-config.txt` sit in the project root. They are listed in `.gitignore`, but the key is a live credential: never print or open them, and rotate it if it ever leaves this machine.
