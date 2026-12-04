import Link from "@/components/PendingLink";
import { AlertTriangle, CalendarDays, ChevronRight, Flag, MessageCircle, Sun, Timer } from "lucide-react";
import type { ReactNode } from "react";
import { SERVICES, SERVICE_ORDER, type ServiceKey } from "@/features/admin/services";
import type { ActionItems } from "@/features/admin/action-items";
import { DailyTrend } from "./daily-trend";

export type ServiceKpi = {
  today: number | null;
  yesterday?: number | null;
  spark?: number[];
  unit?: string;
  label: string;
  note?: string;
  href: string;
  extra?: { label: string; value: string }[];
};

const SERVICE_DESCRIPTIONS: Record<ServiceKey, string> = {
  health: "회원 · 요금제 · 코칭 · 고객센터",
  memo: "사용자 · 메모 · 접속 통계",
  iq: "응시 통계 · 문제 해설",
  liquor: "상품 · 가격 · 방문 통계",
};

export function DashboardView({ actions, kpis, children, serviceCards, activity, status }: {
  actions: ActionItems;
  kpis: Record<ServiceKey, ServiceKpi>;
  children?: ReactNode;
  activity?: ReactNode;
  status?: ReactNode;
  serviceCards?: Partial<Record<ServiceKey, ReactNode>>;
}) {
  const now = new Date();
  const today = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric", weekday: "short" }).format(now);
  const endDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
  const todo = [
    { label: "미확인 문의", detail: "고객의 답변을 기다리고 있어요", n: actions.supportUnread, href: "/admin/health/support", icon: MessageCircle, tone: "bg-sky-50 text-sky-600 dark:bg-sky-950 dark:text-sky-300" },
    { label: "미처리 신고", detail: "커뮤니티 내용을 확인해 주세요", n: actions.reportsOpen, href: "/admin/health/reports", icon: Flag, tone: "bg-red-50 text-red-500 dark:bg-red-950 dark:text-red-300" },
    { label: "앱 오류", detail: `최근 ${actions.appErrorDays || 7}일 동안 수집된 오류`, n: actions.appErrors, href: "/admin/health/events", icon: AlertTriangle, tone: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300" },
    { label: "크론 실패 · 미실행", detail: "예약 작업의 실행 상태를 확인하세요", n: actions.cronIssues, href: "/admin/health/crons", icon: Timer, tone: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300" },
  ];
  const pending = todo.reduce((sum, t) => sum + (t.n ?? 0), 0);
  const unknown = todo.some(t => t.n === null);
  return <div className="admin-dashboard">
    <header className="admin-dashboard-heading"><div><p className="admin-eyebrow">YOUR WORKSPACE, AT A GLANCE</p><h1 className="admin-page-title">대시보드</h1><p className="admin-description">서비스의 오늘을 한눈에, 중요한 일에 더 가까이.</p></div><span className="admin-date"><CalendarDays size={16} aria-hidden="true" />{today}</span></header>
    <section className="admin-welcome"><span className="admin-welcome-icon"><Sun size={23} aria-hidden="true" /></span><div><h2>좋은 하루예요, 관리자님.</h2><p>{unknown ? `확인된 처리 대기 항목은 ${pending.toLocaleString("ko-KR")}건이며, 일부 현황을 불러오지 못했어요.` : pending ? `확인이 필요한 일이 ${pending.toLocaleString("ko-KR")}건 있어요. 오늘의 운영 현황을 살펴보세요.` : "처리할 일을 모두 확인했어요. 오늘의 서비스 현황을 살펴보세요."}</p></div><a href="#admin-tasks">처리할 일 확인</a></section>
    <section aria-labelledby="services-heading"><h2 id="services-heading" className="admin-section-heading">오늘의 서비스 <small>전체 4개 서비스</small></h2><div className="admin-kpi-grid">{SERVICE_ORDER.map(key => <div key={key}>{serviceCards?.[key] ?? <KpiCard service={key} kpi={kpis[key]} />}</div>)}</div></section>
    <div className="admin-summary-grid"><DailyTrend values={kpis.health.spark} endDate={endDate} /><section id="admin-tasks" className="admin-panel scroll-mt-24"><div className="admin-panel-head"><h2>처리할 일 <span className="admin-count">{unknown ? `${pending}+` : pending}</span></h2></div>{todo.map(({ label, detail, n, href, icon: Icon, tone }) => <Link key={href} href={href} className="admin-todo"><span className={`admin-todo-icon ${tone}`}><Icon size={18} aria-hidden="true" /></span><span><b>{label}</b><small>{n === null ? "불러오지 못함" : detail}</small></span><strong>{n === null ? "—" : n.toLocaleString("ko-KR")}</strong><ChevronRight size={15} className="text-zinc-400" aria-hidden="true" /></Link>)}</section></div>
    <section className="admin-panel admin-service-table"><h2>서비스 관리</h2><table><thead><tr><th>서비스</th><th className="admin-service-description">관리 항목</th><th>바로가기</th></tr></thead><tbody>{SERVICE_ORDER.map(key => <tr key={key}><td><div className="admin-service-name"><span className={`admin-service-symbol service-${key}`}>{SERVICES[key].short}</span><div><b>{SERVICES[key].label}</b><small>{kpis[key].label}</small></div></div></td><td className="admin-service-description">{SERVICE_DESCRIPTIONS[key]}</td><td><Link href={kpis[key].href} className="admin-manage-link">관리하기</Link></td></tr>)}</tbody></table></section>
    {(activity || status) && <div className="admin-summary-grid">{activity}{status}</div>}
    {children}
  </div>;
}

export function KpiCard({ service, kpi }: { service: ServiceKey; kpi: ServiceKpi }) {
  const svc = SERVICES[service];
  const delta = kpi.today !== null && kpi.yesterday != null ? kpi.today - kpi.yesterday : null;
  return <Link href={kpi.href} className="admin-kpi">
    <div className="admin-kpi-heading"><span className={`admin-service-symbol service-${service}`}>{svc.short}</span>{svc.label}<small>{kpi.label}</small></div>
    <div className="admin-kpi-value"><span>{kpi.today === null ? "—" : kpi.today.toLocaleString("ko-KR")}</span>{kpi.today !== null && <small>{kpi.unit ?? "명"}</small>}{delta !== null && <span className={`admin-kpi-delta ${delta < 0 ? "negative" : ""}`} title="어제 대비 인원 차이">{delta > 0 ? "+" : delta < 0 ? "−" : "±"}{Math.abs(delta).toLocaleString("ko-KR")}{kpi.unit ?? "명"}</span>}</div>
    <div className="admin-kpi-note">{kpi.note ? <span>{kpi.note}</span> : delta !== null ? <span>어제 대비</span> : <span>{kpi.label}</span>}{kpi.extra?.map(e => <span key={e.label}>{e.label} <b>{e.value}</b></span>)}</div>
    {kpi.spark && kpi.spark.length > 1 && <div className="admin-kpi-chart"><Spark values={kpi.spark} color={svc.stroke} /></div>}
  </Link>;
}

function Spark({ values, color }: { values: number[]; color: string }) {
  const w = 300, h = 42;
  const max = Math.max(...values, 1);
  const points = values.map((v, i) => [i * w / (values.length - 1), h - 5 - v / max * (h - 12)]);
  const line = points.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
  return <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="block h-10 w-full" aria-hidden="true"><path d={`${line}L${w},${h}L0,${h}Z`} fill={color} opacity={0.07} /><path d={line} fill="none" stroke={color} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>;
}

export function OverviewCard({ title, href, linkLabel, children }: { title: string; href: string; linkLabel: string; children: ReactNode }) {
  return <section className="admin-panel overflow-hidden"><div className="admin-panel-head mb-4"><h2>{title}</h2><Link href={href} className="admin-manage-link">{linkLabel}</Link></div>{children}</section>;
}
