"use client";

import Link from "@/components/PendingLink";
import { usePathname } from "next/navigation";
import { ChevronRight, LayoutDashboard, LogOut, MessageCircle, Server, Settings, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOutAction } from "@/features/auth/actions";
import { SERVICES, type ServiceKey } from "@/features/admin/services";
import { NAV_SCOPES, activeHref, allNavHrefs } from "@/features/admin/nav-model";

export function AdminNav({ badges = {}, expandAll = false }: { badges?: Record<string, number>; expandAll?: boolean }) {
  const active = activeHref(usePathname(), allNavHrefs());
  const badge = (n?: number) => n ? <span className="admin-nav-badge">{n > 99 ? "99+" : n}</span> : null;
  const quick = [
    { href: "/admin", label: "대시보드", icon: LayoutDashboard },
    { href: "/admin/health/members", label: "회원 관리", icon: Users },
    { href: "/admin/health/support", label: "고객센터", icon: MessageCircle },
    { href: "/admin/server", label: "서버 관리", icon: Server },
  ];
  return <nav aria-label="전체 서비스 메뉴" className={cn("admin-navigation", expandAll && "admin-navigation-sheet")}>
    <Link href="/admin" className="admin-brand"><span className="admin-brand-mark">b°</span><span>bit-o<small>ADMIN WORKSPACE</small></span></Link>
    <div className="admin-workspace"><span>B</span><div><b>Bit-O 워크스페이스</b><small>통합 서비스 관리</small></div></div>
    <p className="admin-nav-label">WORKSPACE</p>
    {quick.map(({ href, label, icon: Icon }) => <Link key={href} href={href} aria-current={active === href ? "page" : undefined} className={cn("admin-nav-row", active === href && "is-active")}><Icon size={18} aria-hidden="true" />{label}{badge(badges[href])}</Link>)}
    <p className="admin-nav-label admin-nav-services-label">CONNECTED SERVICES <span>4</span></p>
    {NAV_SCOPES.filter(s => s.key !== "all").map(scope => {
      const svc = SERVICES[scope.key as ServiceKey];
      const links = scope.tabs.flatMap<{ href: string; label: string; section?: string }>(tab => tab.segments?.map(s => ({ ...s, section: tab.label })) ?? [{ href: tab.href, label: tab.label }]);
      const groupActive = links.some(l => l.href === active);
      let previousSection: string | undefined;
      return <div key={scope.key}><Link href={scope.href} className={cn("admin-nav-row admin-service-row", groupActive && "is-service-active")}>{svc ? <span className={`admin-service-symbol service-${scope.key}`}>{svc.short}</span> : <Server size={22} aria-hidden="true" />}{scope.label}<ChevronRight size={15} className="ml-auto" aria-hidden="true" /></Link>
        {(groupActive || expandAll) && <div className="admin-subnav">{links.map(link => { const section = link.section && link.section !== previousSection; previousSection = link.section;
          return <div key={link.href}>{section && <p className="admin-subnav-label">{link.section}</p>}<Link href={link.href} aria-current={active === link.href ? "page" : undefined} className={cn("admin-nav-row", active === link.href && "is-active")}>{link.label}{badge(badges[link.href])}</Link></div>;
        })}</div>}
      </div>;
    })}
    <p className="admin-nav-label admin-nav-services-label">OPERATIONS</p>
    {NAV_SCOPES.find(s => s.key === "all")!.tabs.filter(t => t.href !== "/admin").map(tab => <Link key={tab.href} href={tab.href} aria-current={active === tab.href ? "page" : undefined} className={cn("admin-nav-row", active === tab.href && "is-active")}>{tab.label}</Link>)}
    <div className="admin-nav-bottom"><Link href="/admin/health/settings" className="admin-nav-row"><Settings size={18} aria-hidden="true" />관리자 설정</Link><div className="admin-account"><span>BO</span><div><b>Bit-O 관리자</b><small>Admin workspace</small></div></div><form action={signOutAction}><button type="submit" className="admin-nav-row w-full"><LogOut size={17} aria-hidden="true" />로그아웃</button></form></div>
  </nav>;
}
