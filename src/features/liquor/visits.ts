import "server-only";

import { requireAdmin } from "@/features/admin/admin";
import { adminDb } from "@/lib/supabase/admin-clients";
import { seoulDayStartUtcIso } from "@/lib/date";

export type LiquorVisitDay = { day: string; visits: number };

/** Exact indexed counts avoid PostgREST row limits; never expose visit records. */
export async function getLiquorVisitDays(now = new Date()): Promise<LiquorVisitDay[] | null> {
  await requireAdmin();
  const db = adminDb("liquor");
  const today = Date.parse(seoulDayStartUtcIso(now));
  const days = Array.from({ length: 30 }, (_, i) =>
    new Date(today - (29 - i) * 86_400_000 + 9 * 3_600_000).toISOString().slice(0, 10));
  const result: LiquorVisitDay[] = [];
  try {
    // Bound concurrent requests while retaining exact counts for busy days.
    for (let i = 0; i < days.length; i += 5) {
      const chunk = await Promise.all(days.slice(i, i + 5).map(async (day) => {
        const start = new Date(`${day}T00:00:00+09:00`);
        const end = new Date(Math.min(start.getTime() + 86_400_000, now.getTime()));
        const { count, error } = await db.from("site_visit")
          .select("id", { count: "exact", head: true })
          .gte("created_at", start.toISOString())
          .lt("created_at", end.toISOString());
        if (error || count === null) throw new Error("Visit count unavailable");
        return { day, visits: count };
      }));
      result.push(...chunk);
    }
    return result;
  } catch {
    return null;
  }
}
