import { createElement, type AnchorHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/admin" }));
vi.mock("@/features/auth/actions", () => ({ signOutAction: vi.fn() }));
vi.mock("@/components/PendingLink", () => ({ default: (props: AnchorHTMLAttributes<HTMLAnchorElement>) => createElement("a", props) }));

import { AdminNav } from "@/features/admin/components/admin-nav";
import { DashboardView, type ServiceKpi } from "@/features/admin/components/dashboard-view";
import { allNavHrefs } from "@/features/admin/nav-model";
import type { ServiceKey } from "@/features/admin/services";

describe("redesigned admin navigation and dashboard", () => {
  it("keeps every current menu destination accessible in the expanded menu", () => {
    const html = renderToStaticMarkup(createElement(AdminNav, { expandAll: true }));
    for (const href of allNavHrefs()) expect(html).toContain(`href="${href}"`);
  });

  const kpis = Object.fromEntries(["health", "memo", "iq", "liquor"].map(key => [key, { today: null, label: "접속", href: `/admin/${key}` }])) as Record<ServiceKey, ServiceKpi>;

  it("does not turn unavailable service data into successful zero totals", () => {
    const html = renderToStaticMarkup(createElement(DashboardView, { kpis, actions: { supportUnread: null, reportsOpen: null, appErrors: null, appErrorDays: 7, cronIssues: null } }));
    expect(html).toContain("일부 현황을 불러오지 못했어요");
    expect(html).toContain("접속 추이를 불러오지 못했어요");
    expect(html).not.toContain("처리할 일을 모두 확인했어요");
  });

  it("preserves streamed service cards, activity and status content", () => {
    const html = renderToStaticMarkup(createElement(DashboardView, { kpis, actions: { supportUnread: 0, reportsOpen: 0, appErrors: 0, appErrorDays: 7, cronIssues: 0 }, serviceCards: { memo: "streamed-memo-card" }, activity: "current-activity", status: "current-service-status" }));
    expect(html).toContain("streamed-memo-card");
    expect(html).toContain("current-activity");
    expect(html).toContain("current-service-status");
    expect(html).toContain("처리할 일을 모두 확인했어요");
  });
});
