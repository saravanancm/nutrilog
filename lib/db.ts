import { createClient } from "@libsql/client";
import type { LogEntry, MealCategory } from "@/types";

// Local dev: file:./calorie.db
// Production (Turso): libsql://your-db.turso.io  +  authToken
const client = createClient({
  url: process.env.TURSO_DATABASE_URL ?? "file:./calorie.db",
  authToken: process.env.TURSO_AUTH_TOKEN,
});

let initialized = false;

async function ensureSchema() {
  if (initialized) return;
  await client.execute(`
    CREATE TABLE IF NOT EXISTS food_log (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      date       TEXT    NOT NULL,
      food_id    TEXT    NOT NULL,
      food_name  TEXT    NOT NULL,
      servings   REAL    NOT NULL DEFAULT 1,
      calories   REAL    NOT NULL,
      protein    REAL    NOT NULL,
      carbs      REAL    NOT NULL,
      fat        REAL    NOT NULL,
      meal       TEXT    NOT NULL DEFAULT 'snack',
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    )
  `);
  await client.execute(
    "CREATE INDEX IF NOT EXISTS idx_food_log_date ON food_log(date)"
  );
  // Safe migration: no-op if column already exists
  try {
    await client.execute(
      "ALTER TABLE food_log ADD COLUMN meal TEXT NOT NULL DEFAULT 'snack'"
    );
  } catch {
    // Column already present — ignore
  }
  initialized = true;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function rowToEntry(row: Record<string, any>): LogEntry {
  return {
    id: Number(row.id),
    date: String(row.date),
    foodId: String(row.food_id),
    foodName: String(row.food_name),
    servings: Number(row.servings),
    calories: Number(row.calories),
    protein: Number(row.protein),
    carbs: Number(row.carbs),
    fat: Number(row.fat),
    meal: (String(row.meal ?? "snack")) as MealCategory,
    createdAt: String(row.created_at),
  };
}

export async function getLog(date: string): Promise<LogEntry[]> {
  await ensureSchema();
  const result = await client.execute({
    sql: "SELECT * FROM food_log WHERE date = ? ORDER BY id ASC",
    args: [date],
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return result.rows.map((r) => rowToEntry(r as Record<string, any>));
}

export async function addEntry(
  entry: Omit<LogEntry, "id" | "createdAt">
): Promise<LogEntry> {
  await ensureSchema();
  const result = await client.execute({
    sql: `INSERT INTO food_log (date, food_id, food_name, servings, calories, protein, carbs, fat, meal)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      entry.date,
      entry.foodId,
      entry.foodName,
      entry.servings,
      entry.calories,
      entry.protein,
      entry.carbs,
      entry.fat,
      entry.meal ?? "snack",
    ],
  });
  const fetched = await client.execute({
    sql: "SELECT * FROM food_log WHERE id = ?",
    args: [result.lastInsertRowid!],
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return rowToEntry(fetched.rows[0] as Record<string, any>);
}

export async function deleteEntry(id: number): Promise<boolean> {
  await ensureSchema();
  const result = await client.execute({
    sql: "DELETE FROM food_log WHERE id = ?",
    args: [id],
  });
  return result.rowsAffected > 0;
}
