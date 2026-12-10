import { beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ from: vi.fn(), select: vi.fn(), gte: vi.fn(), lt: vi.fn(), requireAdmin: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/features/admin/admin", () => ({ requireAdmin: mocks.requireAdmin }));
vi.mock("@/lib/supabase/admin-clients", () => ({ adminDb: () => ({ from: mocks.from }) }));
import { getLiquorVisitDays } from "@/features/liquor/visits";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.from.mockReturnValue({ select: mocks.select });
  mocks.select.mockReturnValue({ gte: mocks.gte });
  mocks.gte.mockReturnValue({ lt: mocks.lt });
  mocks.lt.mockResolvedValue({ count: 0, error: null });
});

it("uses 30 KST dates, exact counts beyond row limits, and exclusive boundaries", async () => {
  mocks.lt.mockResolvedValueOnce({ count: 2500, error: null });
  const result = await getLiquorVisitDays(new Date("2026-12-09T15:30:00Z"));
  expect(result).toHaveLength(30);
  expect(result?.[0]).toEqual({ day: "2026-11-11", visits: 2500 });
  expect(result?.at(-1)).toEqual({ day: "2026-12-10", visits: 0 });
  expect(mocks.gte).toHaveBeenNthCalledWith(1, "created_at", "2026-11-10T15:00:00.000Z");
  expect(mocks.lt).toHaveBeenNthCalledWith(1, "created_at", "2026-11-11T15:00:00.000Z");
  expect(mocks.lt).toHaveBeenLastCalledWith("created_at", "2026-12-09T15:30:00.000Z");
  expect(mocks.select).toHaveBeenCalledWith("id", { count: "exact", head: true });
  expect(mocks.requireAdmin).toHaveBeenCalledOnce();
});

it("keeps a successful empty period as zeros", async () => {
  expect((await getLiquorVisitDays())?.every((day) => day.visits === 0)).toBe(true);
});

it.each([{ count: null, error: null }, { count: null, error: { message: "missing table" } }])("does not display unavailable counts as zero: %j", async (failure) => {
  mocks.lt.mockResolvedValueOnce(failure);
  expect(await getLiquorVisitDays()).toBeNull();
});

it("handles network failures without breaking the page", async () => {
  mocks.lt.mockRejectedValueOnce(new Error("network"));
  expect(await getLiquorVisitDays()).toBeNull();
});

it("does not query visits when admin authentication fails", async () => {
  mocks.requireAdmin.mockRejectedValueOnce(new Error("unauthorized"));
  await expect(getLiquorVisitDays()).rejects.toThrow("unauthorized");
  expect(mocks.from).not.toHaveBeenCalled();
});
