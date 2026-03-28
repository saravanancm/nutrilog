# NutriLog — Project Plan

## What We Built

The initial build (2026-03-28) established a functional calorie tracker with:

- **Data layer** — SQLite via `better-sqlite3`, singleton DB with schema init, REST API routes (`/api/foods`, `/api/log`, `/api/log/[id]`), all in Next.js App Router
- **Food database** — 55+ Indian and American foods in a static `foods.ts` file with `searchFoods()` helper
- **Quick-add flow** — Live search with 200ms debounce, food cards grid, one-click add
- **AI modes** — Three Gemini-powered input modes: text description, photo upload, voice recording; all follow the same confirm-before-log pattern with `AIResultCard`
- **Daily summary** — `MacroSummary` showing calorie count, progress bar, and protein/carbs/fat chips

## What We Improved

The Ralph-loop design polish pass (2026-03-28) elevated the app from functional to professional:

### Features Added
- **Meal categories** — Breakfast / Lunch / Dinner / Snack selector auto-guesses based on time of day. Persisted in the `meal` TEXT column via safe `ALTER TABLE` migration — existing rows default to `snack`
- **Grouped food log** — `FoodLog` now renders a labelled section per meal (colour-coded: amber/sky/violet/emerald) with per-meal calorie subtotals and a total entry count row
- **Smart progress bar** — `MacroSummary` calorie bar is green <75%, amber 75–95%, orange 95–110%, rose >110%; remaining/over pill changes accordingly
- **Per-macro progress bars** — Each macro card (protein/carbs/fat) has its own mini bar against a daily target (150g P / 250g C / 65g F)

### Visual Quality
- **Brand identity** — App renamed to NutriLog; sticky header with logo tile, app name, date, and live calorie counter
- **Color system** — Consistent dark palette: `slate-950` background, `slate-900` cards, `slate-800` borders; emerald primary, macro accents (sky/violet/rose/amber)
- **Typography** — Switched to Inter via Google Fonts; tabular-nums for all calorie counters; better size hierarchy across headings, labels, values
- **FoodCard** — Macro grid in a rounded inset panel; category badge as a small border chip; `active:scale-[0.97]` press feel on Add button
- **Empty states** — Both `FoodSearch` (no results) and `FoodLog` (no entries) have icon+copy empty states pointing users to the next action
- **Loading skeletons** — Reduced from 8 to 6 to match typical viewport; consistent `animate-pulse` on rounded cards
- **Focus states** — Accessible `focus-visible` ring using emerald color system
- **Slim scrollbar** — Custom WebKit scrollbar in `globals.css`

### Code Quality
- `MealCategory` union type extracted to `types/index.ts`; threaded through DB, API, and components
- `AIPanel` wrapper component in `CalorieTracker.tsx` eliminates three identical AI section wrappers
- `MacroCell` and `MacroCard` sub-components reduce repetition in the macro grids
- `FoodEntryRow` extracted from `FoodLog` for clean list rendering

## Future Roadmap

| Priority | Feature | Notes |
|----------|---------|-------|
| High | **Deploy to Netlify** | `netlify.toml`, Turso SQLite for serverless, env var for Gemini key |
| High | **Configurable calorie goal** | `localStorage` setting; surfaced in a settings panel or inline edit |
| Medium | **Serving size multiplier** | 0.5 / 1 / 1.5 / 2× before logging; multiply all macros client-side |
| Medium | **7-day history chart** | Weekly calorie + macro trend using recharts; new `/api/log/week` route |
| Medium | **Barcode scanning** | Camera API + Open Food Facts REST API lookup |
| Low | **PWA / installable** | `manifest.json` + service worker for offline use and home-screen install |
| Low | **Export to CSV** | Download today or week as CSV for external tracking |
