# AI Frontend Integration — 2026-03-28

## What Was Added

Connected the three Gemini API routes to the frontend. The app now has four ways to add food to the daily log.

### New Components

| File | Purpose |
|------|---------|
| `components/AIResultCard.tsx` | Selectable card for a single `AIFoodItem` — shows name, serving, macros, confidence badge, checkbox |
| `components/AITextInput.tsx` | Textarea → `/api/ai/text` → confirmation list → add to log |
| `components/AIImageInput.tsx` | File picker + drag-and-drop → image preview → `/api/ai/image` → confirmation list → add to log |
| `components/AIVoiceInput.tsx` | Mic recorder (MediaRecorder API) or file upload → `/api/ai/voice` → confirmation list → add to log |

### Updated Components

| File | Change |
|------|--------|
| `components/CalorieTracker.tsx` | Added `AddMode` type (`quick \| text \| photo \| voice`), mode selector pill nav, routes each mode to its component, `addToLog` and `handleAddAIItems` shared helpers |

---

## UI Structure

```
Primary tabs: [ Add Food ] [ Today's Log (N) ]

Add Food tab
  Mode selector: [ ⚡ Quick ] [ ✍️ Describe ] [ 📷 Photo ] [ 🎙️ Voice ]

  Quick — existing FoodSearch grid (unchanged)
  Describe — AI Text Input panel
  Photo   — AI Image Input panel
  Voice   — AI Voice Input panel
```

Each AI panel has the label "AI ___ Analysis" + a "Gemini" badge so users know it's AI-powered.

---

## User Flows

### Quick Add (unchanged)
Search → click "+ Add" → entry appears in log

### Describe (text)
1. Type meal description in textarea (e.g. "2 chapatis with dal")
2. Press "Analyze with AI" (or Ctrl/Cmd+Enter)
3. Spinner while Gemini processes
4. Results shown as selectable cards with confidence badges
5. Uncheck any items to exclude
6. "Add N items to log" → log tab opens

### Photo
1. Drop an image or click "Choose photo" (or "Upload")
2. Preview appears immediately
3. Press "Analyze photo"
4. Spinner while Gemini processes the image
5. All detected food items shown as selectable cards
6. Confirm selection → "Add N items to log"
7. "Try another photo" to reset

### Voice
1. Tap the mic button → browser requests microphone permission
2. Recording timer counts up; tap again to stop
3. Audio preview player appears for review
4. Press "Analyze audio"
5. Spinner while Gemini transcribes + analyzes
6. Results as selectable cards → confirm → add to log
7. OR: skip mic and "Upload audio file" (WAV, MP3, MP4, WebM, OGG, FLAC, AAC)

---

## Technical Decisions

### Single `addToLog` helper in `CalorieTracker`
All four modes (quick, text, photo, voice) ultimately call one `addToLog(payload)` function that POSTs to `/api/log` and updates state. This avoids duplicating the fetch/state-update logic across modes. AI items receive a generated `foodId` (`ai-{timestamp}-{random}`) instead of a static ID.

### Sequential adds for multi-item AI results
When a user confirms multiple items from an AI analysis (e.g. "chicken + rice + salad" from one photo), `handleAddAIItems` loops and calls `addToLog` for each item sequentially. This keeps each entry as a separate log row, consistent with how quick-add works.

### Confirmation step before logging (AI modes only)
AI results are never auto-logged. The user always sees a list of detected items with checkboxes before anything is written to the database. This matches the brief's requirement to "show all items so the user can confirm before adding."

### MediaRecorder for browser mic recording
Used the Web Audio `MediaRecorder` API — no third-party library needed. Prefers `audio/webm` (Chrome) with fallback to `audio/ogg` (Firefox). Both are in the API route's allowlist. Chunks are collected via `ondataavailable` every 250ms and assembled into a `Blob` on stop.

### Drag-and-drop for image upload
Image panel supports both click-to-upload and drag-and-drop. `URL.createObjectURL()` is used for the instant preview — no server round-trip needed for the preview itself.

### Error messages
- Missing/malformed input → 400: shown as red banner below the form
- Gemini failure → 502: shown as "Something went wrong. Please try again."
- No foods detected: "No food items found/detected. Try a more specific description/clearer photo."
- Mic denied: "Microphone access denied. Please allow microphone permission and try again."

### Loading state
Each panel has its own `loading` boolean; a CSS `animate-spin` spinner is shown inline in the action button. The button is `disabled` while loading to prevent double-submits.

### Auto-switch to log tab
After successfully adding items, the app automatically switches to "Today's Log" so the user can see what was added.

### Confidence badges
Each `AIResultCard` shows a color-coded confidence badge:
- `high` → emerald (Gemini is sure)
- `medium` → amber (some ambiguity — e.g. food partially visible)
- `low` → slate (rough estimate)

---

## Known Limitations

- MediaRecorder is not supported in Safari iOS < 14.3; the fallback "Upload audio file" works everywhere
- Gemini macro estimates are approximations, especially for home-cooked dishes
- No serving size adjustment UI — all entries are logged as 1 serving
- Voice recording has no maximum duration limit; very long recordings may time out
