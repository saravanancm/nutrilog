# Initial Build — 2026-03-28

## What Was Built

A full-stack calorie tracker web app built from scratch using Next.js 15, TypeScript, Tailwind CSS, and SQLite. The app is a single-page UI with no authentication — it opens immediately ready to log food.

### Features Delivered

- **Food search**: 55 pre-loaded foods (20 Indian, 20 American, 15 common) with instant keyword filtering
- **Food log**: per-day diary stored in SQLite, persists across refreshes and server restarts
- **Macro summary**: live calorie progress bar (target: 2000 kcal), protein/carbs/fat chips
- **Delete**: hover any log entry to reveal trash icon; entry removed immediately
- **Tab UI**: "Search Foods" and "Today's Log" tabs keep the page clean

### Food Coverage

| Category  | Count | Examples                                             |
|-----------|-------|------------------------------------------------------|
| Indian    | 21    | Dal, Chapati, Biryani, Paneer, Idli, Chole, Lassi    |
| American  | 20    | Chicken breast, Greek yogurt, Oatmeal, Salmon        |
| Common    | 15    | White/brown rice, Boiled egg, Mango, Lentils, Tofu   |

---

## Technical Decisions

### Next.js App Router (not Pages Router)
Chose App Router because it co-locates API routes with pages under `app/`, supports React Server Components, and is the default for all new Next.js projects since v13. The main page is a thin server shell that imports a `"use client"` component tree.

### SQLite via `better-sqlite3` (not Postgres / Prisma)
The brief asked for local persistence with no external dependencies. `better-sqlite3` is synchronous, zero-config, fast, and produces a single `.db` file in the project root. No ORM or migration tooling needed at this scale — raw SQL with a singleton connection is clear and minimal.

### Static food data in `lib/foods.ts`
All 55 foods are stored as a TypeScript array. This avoids a seed script, is instantly readable/editable, and allows the `/api/foods` route to filter entirely in memory with no DB read — fast enough for ~55 items. A database seeding approach would be warranted at 1000+ items.

### No state management library
All app state (entries, active tab, search query) lives in `CalorieTracker.tsx` via `useState`. The component tree is shallow enough that prop drilling is straightforward. Redux / Zustand / Jotai would add complexity without benefit here.

### Tailwind CSS (utility-first, dark theme)
Tailwind enables rapid iteration without a separate CSS file per component. The dark (`slate-900`) palette was chosen because calorie tracking apps are often used at night and a dark UI reduces eye strain. Colors follow a consistent system: amber = calories, sky = protein, violet = carbs, rose = fat.

### Gemini API key present but deferred
The `.env` already contains `GEMINI_API_KEY`. It is not wired up in this build. The planned use is to call Gemini when a user types a food that doesn't exist in the static list, returning an estimated calorie/macro breakdown. Deferred because the static list covers common use cases and adding AI lookup would require input validation, rate limiting, and error UX work.

### Next.js 15 `params` as Promise
Next.js 15 changed route handler `params` to be a `Promise`. The `DELETE /api/log/[id]` handler was updated to `async` and `await params` accordingly.

---

## File Creation Order

1. `package.json` — bootstrapped manually (folder name has capitals, blocked `create-next-app`)
2. `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.js`
3. `app/globals.css`, `app/layout.tsx`
4. `types/index.ts`
5. `lib/foods.ts` (55 foods)
6. `lib/db.ts` (SQLite singleton)
7. `app/api/foods/route.ts`, `app/api/log/route.ts`, `app/api/log/[id]/route.ts`
8. `components/FoodCard.tsx`, `MacroSummary.tsx`, `FoodSearch.tsx`, `FoodLog.tsx`, `CalorieTracker.tsx`
9. `app/page.tsx`
10. `CLAUDE.md`, `docs/2026-03-28-initial-build.md`

---

## Known Limitations

- No serving size adjustment UI (always adds 1 serving)
- No history beyond today (date picker not yet implemented)
- No calorie goal customisation (hardcoded 2000 kcal)
- Gemini integration not yet connected
