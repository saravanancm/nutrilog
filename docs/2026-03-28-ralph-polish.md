# Design Polish Pass — 2026-03-28

**Method:** Ralph Wiggum iterative improvement (3 rounds)
**Verified by:** Frontend design review after each round

---

## What Ralph Found

### Round 1 audit — Structure gaps

| Issue | Severity | Finding |
|-------|----------|---------|
| No meal categories | High | All log entries mixed together; user has no way to distinguish Breakfast from Dinner |
| No meal column in DB | High | Schema had no `meal` field; the feature couldn't be added without a migration |
| Progress bar static color | Medium | Bar was always amber, then rose — no nuanced feedback at 25%, 75%, 110% |
| No macro sub-goals | Medium | The macro chips showed values but gave no sense of whether they were on track |

### Round 2 audit — Visual quality

| Issue | Severity | Finding |
|-------|----------|---------|
| No app identity | High | Header said "Calorie Tracker" with a plain emoji — looked like a tutorial |
| FoodCard add button had no press feedback | Medium | `active:scale-95` was missing — felt unresponsive on touch devices |
| Empty states sent users nowhere | Medium | "No foods found" text with no CTA; users didn't know to try AI modes |
| Category badge styling inconsistent | Low | Mixed `rounded-full` and inlined style strings; no border on badge chips |
| Background too light | Low | `slate-900` body wasn't dark enough to contrast the card surfaces |
| Font was system fallback | Low | No Google Fonts import; Inter not loaded — inconsistent across OS |

---

## What Was Improved

### Features (Round 1)

**Meal category system**
- `MealCategory = "breakfast" | "lunch" | "dinner" | "snack"` added to `types/index.ts`
- `meal TEXT NOT NULL DEFAULT 'snack'` column added to `food_log` via safe `ALTER TABLE` migration in `db.ts` — existing rows get `snack`, new rows get the selected meal
- `POST /api/log` now reads and validates `meal` from the request body
- `CalorieTracker` exposes a 4-button meal selector that auto-guesses based on hour of day; selected meal is threaded into every `addToLog` call
- `FoodLog` groups entries into labelled sections (Breakfast / Lunch / Dinner / Snack) in fixed display order; each section shows a colour-coded header, per-meal calorie total, and a unified entry list

**MacroSummary smart colors**
- Calorie bar: emerald <75% → amber 75–95% → orange 95–110% → rose >110%
- Remaining/over pill changes from neutral to rose pill with border when over goal
- Per-macro progress bars against targets (150g protein / 250g carbs / 65g fat)

### Visual polish (Round 2)

**Brand & header**
- App renamed `NutriLog` in UI and `<title>`
- Sticky header with `backdrop-blur`, logo tile with emerald background, app name + date on the left, live kcal count on the right

**Color system**
- Body background deepened to `#020817` (slate-950-equivalent)
- All cards on `slate-900`, borders on `slate-800` — consistent 3-level surface hierarchy
- AI badge chip: border + low-opacity background instead of solid color

**FoodCard**
- Macro row moved into a `bg-slate-800/50` inset panel for grouping
- Category badge uses border chip style (matches confidence badges in `AIResultCard`)
- `active:scale-[0.97]` on Add button

**FoodSearch empty state**
- Icon + heading + copy pointing to AI modes
- Skeleton count reduced to 6 (matches a typical mobile viewport)
- Focus ring added (emerald, `focus-visible` only)

**AIResultCard**
- Confidence badge gains a colored dot indicator
- Checked state uses `shadow-sm shadow-emerald-900/30` for lift
- Macro grid moved into inset panel (consistent with FoodCard)

**Typography & global styles**
- Inter font imported via Google Fonts
- `tabular-nums` applied to calorie counters via utility class
- `line-clamp-2` utility in `globals.css`
- Slim custom scrollbar (6px, slate-700)
- `focus-visible` button ring (emerald, 2px)

---

## Design Review Verdict

**Round 1:** Structure correct. Meal grouping works cleanly. Progress bar colors communicate at a glance.
**Round 2:** Visual quality meets "real product" bar. Header is confident. Cards are consistent. Interactions have feedback.
**Round 3:** Docs complete. CLAUDE.md under 200 lines. PLAN.md captures What/What/Future. This log captures the full audit trail.

The app now meets all six quality criteria specified:
1. ✅ Looks like a real product (NutriLog brand, sticky header, confident palette)
2. ✅ Clean layout, consistent spacing, professional typography (Inter, slate hierarchy)
3. ✅ Intuitive (meal selector auto-guesses, empty states guide next action)
4. ✅ Well-arranged (summary → tabs → meal selector → input mode → content)
5. ✅ Responsive (2-column food grid on mobile, macros hidden on xs, max-w-2xl)
6. ✅ Small details (loading skeletons, empty states, press animations, focus rings, error messages)
