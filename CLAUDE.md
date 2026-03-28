# NutriLog — Calorie & Macro Tracker

A single-page calorie and macro tracker web app. No login, no accounts — open it and start logging.

## What It Does

- Search 55+ common Indian and American foods with live filtering
- Select a meal (Breakfast / Lunch / Dinner / Snack) before logging
- Click "+ Add" to log a food to today's diary
- Calorie progress bar: green → yellow → orange → red based on % of goal
- Per-macro mini bars (Protein, Carbs, Fat) with daily targets
- Today's Log groups entries by meal with per-meal calorie subtotals
- Data persists across page refreshes via a local SQLite database
- Delete any entry by hovering and clicking the trash icon
- **AI Describe** — type what you ate, Gemini estimates calories and macros; confirm before logging
- **AI Photo** — drop or upload a meal photo; Gemini identifies all visible foods; select what to log
- **AI Voice** — record with the mic or upload an audio file; Gemini transcribes and estimates nutrition

## How to Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech Stack

| Layer     | Technology                           |
|-----------|--------------------------------------|
| Framework | Next.js 15 (App Router)              |
| Language  | TypeScript                           |
| Styling   | Tailwind CSS + Inter font            |
| Database  | SQLite via `better-sqlite3`          |
| Food data | Static list in `lib/foods.ts`        |
| AI        | Google Gemini `gemini-2.5-flash-lite` |

## Folder Structure

```
app/
  layout.tsx              Root layout, metadata, viewport
  page.tsx                Renders <CalorieTracker />
  globals.css             Tailwind + Inter + scrollbar styles
  api/
    foods/route.ts        GET /api/foods?q=
    log/route.ts          GET & POST /api/log?date= (supports meal field)
    log/[id]/route.ts     DELETE /api/log/:id
    ai/
      text/route.ts       POST /api/ai/text
      image/route.ts      POST /api/ai/image
      voice/route.ts      POST /api/ai/voice

components/
  CalorieTracker.tsx      State owner, meal selector, add-mode tabs
  MacroSummary.tsx        Smart-color calorie bar + macro cards with progress
  FoodSearch.tsx          Search grid with loading skeletons and empty state
  FoodCard.tsx            Food tile with macro display and + Add button
  FoodLog.tsx             Entries grouped by meal with per-meal totals
  AIResultCard.tsx        Selectable AI result with confidence badge
  AITextInput.tsx         Text → Gemini → confirm → log
  AIImageInput.tsx        Image → Gemini → confirm → log
  AIVoiceInput.tsx        Mic/file → Gemini → confirm → log

lib/
  foods.ts                55+ food entries + searchFoods()
  db.ts                   SQLite singleton, schema init, meal migration
  gemini.ts               Gemini client + analyzeText/Image/Voice

types/
  index.ts                Food, LogEntry, MealCategory, DailyTotals, AI types

docs/                     Dated decision logs
calorie.db                SQLite DB (auto-created, gitignored)
```

## Environment Variables

| Variable         | Purpose                                         |
|------------------|-------------------------------------------------|
| `GEMINI_API_KEY` | Gemini API key for all `/api/ai/*` routes       |

## Database Schema

```sql
CREATE TABLE food_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  date       TEXT    NOT NULL,
  food_id    TEXT    NOT NULL,
  food_name  TEXT    NOT NULL,
  servings   REAL    NOT NULL DEFAULT 1,
  calories   REAL    NOT NULL,
  protein    REAL    NOT NULL,
  carbs      REAL    NOT NULL,
  fat        REAL    NOT NULL,
  meal       TEXT    NOT NULL DEFAULT 'snack',  -- breakfast|lunch|dinner|snack
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);
```

The `meal` column is added via safe migration if missing (ALTER TABLE … ADD COLUMN … DEFAULT 'snack').

## Next Steps

- **Deploy to Netlify** — add `netlify.toml`, set `GEMINI_API_KEY` env var, use Netlify Blobs or Turso for SQLite in production
- **Food history charts** — weekly 7-day calorie and macro trend with `recharts` or `chart.js`
- **User preferences** — configurable calorie goal (currently hardcoded to 2000 kcal) stored in localStorage
- **Barcode scanning** — use the camera to scan barcodes, look up nutrition via Open Food Facts API
- **Serving size adjustment** — 0.5×, 1×, 1.5×, 2× multiplier before logging
