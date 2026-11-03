# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # next dev (port 3000)
npm run build    # next build (also type-checks)
npm run start    # serve the production build
npm run lint     # next lint (there is no ESLint config file)
npm test         # node:test over tests/*.test.ts (pure logic, Node 22+)
npx tsc --noEmit # type-check without touching .next
```

`next dev` and `next build` both write `.next`. Never run `npm run build` while `npm run dev` is running: the dev server then fails with `MODULE_NOT_FOUND` on `_document.js` or `Cannot read properties of undefined (reading '/_app')` and every page returns 500. Build elsewhere instead: `NEXT_DIST_DIR=.next-prod npx next build` (then `NEXT_DIST_DIR=.next-prod npx next start -p 3066`). If `.next` is already corrupted: stop the server, delete `.next`, start again. `next build` rewrites `tsconfig.json` formatting when `NEXT_DIST_DIR` is used; the committed file already contains the `.next-prod/types` include.

The service worker (`public/sw.js`) only registers in production builds, so test offline behaviour against the `.next-prod` build, not `next dev`.

Product spec lives in `Perencanaan Proyek Pilah.md` (PRD, in Indonesian). Treat it as the intent; the code is the truth. UI copy is in Indonesian.

## What this is

Pilah is a mobile-first, offline-capable PWA for personal budgeting with the 50/30/20 rule (Kebutuhan / Keinginan / Tabungan). Stack: Next.js 15 App Router, React 19, Tailwind CSS v4, Zustand, Firebase (Google sign-in + Firestore), Framer Motion, date-fns (id locale), Zod (API validation). `react-hook-form` is installed but unused.

## Data model and write paths

Everything lives under `users/{uid}` (see `lib/firestore/paths.ts`), so one user's data can never share a document with another's; `firestore.rules` scopes access by the same uid, validates every document shape and denies all other paths. The rules are published by hand in the Firebase Console and were not run against the emulator.

| Path | Contents | Written by |
| --- | --- | --- |
| `users/{uid}` | `baseIncome`, `ratios`, `gamification {currentStreak, longestStreak, lastEntryDay}`, `lastBackupAt` | onboarding (`setDoc`), `saveBudget`, streak patch inside the transaction batch, `syncNow` |
| `users/{uid}/transactions/{autoId}` | `type`, `category` (null for income), integer `amount`, `description`, `date`, `createdAt` | `saveTransactions` (batch) |
| `users/{uid}/monthly_summaries/{yyyy-MM}` | month totals, budget snapshot, `finalZenScore`, `closed`, `aiInsight` | `useBackgroundSync`, `rollupPastMonths`, `saveInsight` |

- **Saving is offline-first and never awaited by the UI.** `saveTransactions` builds one `writeBatch` (the transactions plus, when the local day changed, the streak update) and returns its `commit` promise. The store (`transaction-store.addTransactions`) does not await it: the local snapshot updates at once, the write syncs when there is signal, and a rejected commit shows a toast. A text command with several entries is one atomic batch.
- **Streak** (`lib/gamification.ts`): `lastEntryDay` is a local `yyyy-MM-dd`. `nextStreak` returns a patch only when the day changed, so the user document is written at most once a day. `effectiveStreak` shows 0 immediately after a missed day without writing.
- **Monthly summaries** have a fixed id (the month), so writing twice updates one document. `useBackgroundSync` (mounted in the `(app)` layout) rebuilds the current month from the transactions the app already holds and writes it (debounced, only when totals or budget changed since the last write, tracked in localStorage). It skips snapshots that came `fromCache`, so a partial cache can never overwrite the cloud copy. Once a day, online and server-confirmed, `rollupPastMonths` closes the last two finished months from their transactions. Each summary stores the budget it was computed with, so editing income or ratios never rewrites history.
- **Reads are bounded:** the dashboard listens to the current month only (`where date >= start and <= end`, no composite index needed); the recap reads one document per month (`orderBy(documentId(), "desc")`, limit 12); month fetches for old months are capped at 1000 documents.
- **Firestore client** (`lib/firebase/client.ts`) uses `persistentLocalCache` with the multi-tab manager and initialises only in the browser (`db`/`auth` are `undefined` on the server; callers use `db!`). The profile is read cache-first (`getDocFromCache`, then a quiet server refresh). If it cannot be read at all, `profileError` is set and `AuthGuard` shows a retry screen instead of sending an existing user to onboarding, which would overwrite their profile.

## Money flow

1. **Login** (`app/login`) -> `auth-store.login()`; `AuthProvider` (root layout) starts one idempotent `onAuthStateChanged` listener. `AuthGuard` in `app/(app)/layout.tsx` redirects unauthenticated users to `/login` and non-onboarded users to `/onboarding`. New signed-in pages go inside the `(app)` group so they get the nav, guard, transaction subscription, banner and toasts.
2. **Onboarding** (`app/onboarding`) writes the profile once; it redirects away if the user is already onboarded.
3. **Budget** = `calcBudgetAllocation(baseIncome, ratios)`. Spent = expense transactions per category. **Savings is an expense category.** Income transactions have `category: null` and do not change the budget. `calcZenScore` only penalises overspending needs or wants (100 minus a third of the total percent over); underspending or an empty month never lowers it.
4. **Ratios** are always adjusted through `adjustRatios` (`lib/budget.ts`): moving one slider rebalances the other two so the total is exactly 100. `RatioSliders` is shared by onboarding and the profile page; the profile page's `BudgetEditor` edits income and ratios after onboarding.
5. **Adding data** (`AddTransactionModal`, a sheet that mounts fresh on every open) has three tabs:
   - **Cepat** (`components/quick/QuickAddFlow.tsx`, default): step 1 is a draggable coin (swipe up = income, down = expense, or tap a zone); step 2 is the amount (`CurrencyInput variant="xl"`, chips `AMOUNT_STEPS` that add on every tap with a `xN` badge, `Reset ke nol`), description chips (`EXPENSE_CHIPS` / `INCOME_CHIPS` in `lib/quick.ts`, each expense chip implies a budget pot) and a pot selector; then save. Chips and steps live in `lib/quick.ts` so they are unit-tested.
   - **Manual**: full form.
   - **Ketik**: `parseQuickCommand` (`lib/utils`) splits on commas and matches `keluar <kategori> <nominal> <desc>`, `masuk <nominal> <desc>`, `<kategori> <nominal> <desc>`; amounts may contain dots.
   Each tab guards against a double tap saving twice.
6. **Amount fields** use `components/ui/CurrencyInput.tsx`: shows `1.500.000`, but the value is the plain digit string (max 13 digits, no leading zeros) and is stored as an integer.

## Month-end insight

- `lib/insights.ts` (pure, shared by browser and server): `buildFacts` turns a month into compact anonymous facts (budget, spent, usage %, top 5 expenses by cleaned label, activity, previous month delta); `localInsight` writes a rule-based summary with no network; `buildPrompt` returns the system and user prompts (Indonesian persona, strict rules, JSON schema, one example); `parseInsight` validates the model's JSON (length caps, emoji stripped, judgemental words rejected). `cleanLabel` strips anything but letters, digits and basic punctuation from user-written descriptions before they reach a prompt.
- `POST /api/monthly-insights` requires a Firebase ID token, rate-limits per uid (6/hour per server instance), validates the facts with Zod (never raw transactions), re-cleans labels, then calls Groq (`GROQ_MODEL`, default `llama-3.3-70b-versatile`, JSON mode, 20 s timeout). With no `GROQ_API_KEY`, or on any upstream or parsing failure, it returns `localInsight` with a `reason`. The Groq path was written against the documented API and has not been exercised with a real key.
- `lib/insights-client.ts` (`requestInsight`) falls back to `localInsight` for any failure, including offline, so the feature always produces a summary. `components/recap/MonthlyRecap.tsx` (the "Rekap bulanan" tab on the history page) builds the facts, calls it, shows the card and stores the result with the month via `saveInsight`.
- `GET /api/export` requires a Firebase ID token too (`Authorization: Bearer`); the uid comes from `adminAuth.verifyIdToken`, never from the query. Any route that reads user data through Admin must do the same, since Admin bypasses security rules. `lib/firebase/admin.ts` initialises lazily and exports `null` when credentials are missing.

## Offline

- `public/sw.js` (registered by `ServiceWorkerRegister` in production, cache name = build id from `next.config.ts`): on install it fetches every app page and the JS/CSS each references, so every screen opens offline even if never visited. Pages are network-first with a 3.5 s timeout and fall back to the cache; `/_next/static` is cache-first; icons and fonts are stale-while-revalidate; `/api` and Firebase traffic are never touched. The asset regex must allow parentheses (route-group chunks such as `chunks/app/(app)/layout-xxx.js`); an earlier version excluded `)` and broke every `(app)` page offline.
- Data offline comes from Firestore's own IndexedDB cache. `SyncBanner` (offline / syncing / done) reads `hasPendingWrites` from the transaction snapshot; `SyncCard` on the profile page runs `syncNow` (`enableNetwork`, `waitForPendingWrites` with a timeout, then stamps `lastBackupAt`).
- Sign-in itself needs the network once; after that the app opens and records offline.
- Tested end to end against a production build with a real browser and a stopped server (all routes open from the cache). Not tested: a signed-in offline session writing to Firestore, because that needs a real account.

## Architecture notes

- **Pure logic** in `src/lib/*.ts` (`dates`, `gamification`, `budget`, `summary`, `insights`, `quick`) imports siblings with explicit `.ts` extensions (`allowImportingTsExtensions`) so `node --test` can run it without a bundler. Keep these files free of React, Firebase and `@/` aliases. Firestore access lives in `lib/firestore/`, state in `lib/store/`.
- **Motion** (design-motion-principles: Jakub primary, Emil secondary, Jhey only for delight): the add flow is used many times a day, so transitions are 200 ms or less with the iOS sheet curve `[0.32, 0.72, 0, 1]`, springs have `bounce: 0`, and only transform/opacity/filter animate. Bounce is kept for the single "saved" confirmation. `MotionConfig reducedMotion="user"` in the `(app)` layout switches transform animations off for people who ask. Enter = fade + rise + unblur, exits are subtler.
- **Styling:** Tailwind v4 tokens in `app/globals.css` under `@theme` (no `tailwind.config.ts`): `bg-oat`, `text-ink`, `text-ink-light`, `sage`, `terracotta`, `pebble`, `rounded-bento` / `-sm` / `-lg`.
- **Layout:** `BottomNav` on mobile, `Sidebar` at `md:` and up. The installed app's "Catat transaksi" shortcut opens `/dashboard?catat=1`, which the `(app)` layout turns into an open add sheet.
- **Toasts** (`toast-store` + `ToastHost`) and the sync banner sit above the nav; use `useToastStore.getState().push(message, "ok" | "warn")`.

## Icons

No emoji and no icon library. Every icon is a flat SVG drawn from the Duolingo kit's rounded shapes in the Pilah palette:
- `components/icons/UiIcons.tsx` (generated, 24 grid): navigation, categories, actions, sync and chip icons. The body uses `currentColor` (colour it with `text-*`), details are white, accents terracotta. Directional variants reuse `ArrowRightIcon` with a rotate/flip class (`-rotate-45`, `[transform:scaleX(-1)]`).
- `components/icons/PilahIcons.tsx` (generated, 40 grid): `WaveIcon` (swings around the wrist) and `SproutIcon`.

Both files come from generator scripts built on the `duolingo-character-style` skill kit; the scripts currently live only in a session scratchpad, so recreate them to add or change icons rather than hand-editing a path. Keep emoji out of strings returned by `lib/` and the API routes too.

## Mascot

Two characters (`pria` "Bima", `wanita` "Sari") in the Duolingo flat style, five poses (`wave`, `cheer`, `thumbs`, `calm`, `gentle`). `components/mascot/mascot-data.ts` is **generated static SVG markup**; do not edit it by hand (same generator caveat as the icons). `Mascot.tsx` just injects the markup.

Animation is pure CSS in `globals.css` (`.mascot-live`, `m-*` keyframes), transform/opacity only. Animated SVG groups are nested as `translate(pivot) > .m-class > translate(-pivot)`, so the default SVG `transform-origin` is the pivot; keep that structure when adding motion. Rest state lives in the markup (the blink lid has `transform="scale(1 0)"`), so eyes stay visible without CSS or under `prefers-reduced-motion`. Head and eyes follow the mouse through one shared tracker, `mascot-tracker.ts` (one passive `pointermove` listener, rAF-batched inline `style.transform` writes on `.m-head` / `.m-pupil`, cached rects, off-screen mascots skipped, CSS transition for smoothing). Idle motion sits on the outer groups (`.m-idle`, `.m-glance`) so a CSS animation and the tracker's inline transform never share an element. React can swap the SVG innerHTML (hydration, pose change), so the tracker re-queries its groups when they are detached. Do not use CSS variables for this: an inherited variable change recalculates styles for every descendant.

Both the CSS animations and the tracker are off under `prefers-reduced-motion: reduce` (Windows: Settings > Accessibility > Visual effects > Animation effects), and the tracker is off without a hovering fine pointer. The chosen character persists in `ui-store` (`pilah-ui` in localStorage) and is picked on the profile page; the dashboard picks the pose from the Zen Score (`wave` while the month has no transactions).

## Known gaps

- There is no UI to delete or edit a transaction (`removeTransaction` exists and is wired in the store but unused); `GET /api/export` accepts any date range, the button only sends the current month.
- `firestore.rules`, offline Firestore writes and the Groq call have not been exercised automatically; `npm test` covers the pure logic only. Re-publish `firestore.rules` after every change.
- No ESLint config.
- The in-memory AI rate limiter is per server instance.

## Secrets

`pilah-app-firebase-key.json` (service account) and `pwa-project-firebase-config.txt` sit in the project root. They are listed in `.gitignore`, but the key is a live credential: never print or open them, and rotate it if it ever leaves this machine.
