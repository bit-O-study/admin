"use client";

import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { locate } from "@/features/admin/nav-model";
import { openCommandPalette } from "./command-palette";

export function TopBar({ status, email }: { status?: ReactNode; email?: string | null }) {
  const location = locate(usePathname());
  const label = location.segment?.label ?? location.tab?.label ?? location.scope.label;
  return <header className="admin-topbar sticky top-0 z-20 hidden items-center gap-3 backdrop-blur lg:flex">
    <a href="#admin-content" className="admin-skip">본문으로 이동</a>
    <div className="admin-breadcrumb">{location.scope.label}<span>/</span><b>{label}</b></div>
    <button type="button" onClick={openCommandPalette} className="admin-search-trigger ml-auto flex h-10 items-center gap-3 rounded-lg px-3 text-sm"><Search size={16} aria-hidden="true" />통합 검색<kbd className="rounded border border-line px-1.5 text-[11px]">Ctrl K</kbd></button>
    {status}<span className="admin-top-avatar" title={email ?? "관리자"}>BO</span>
  </header>;
}
