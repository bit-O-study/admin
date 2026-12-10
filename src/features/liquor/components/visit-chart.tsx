"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { LiquorVisitDay } from "@/features/liquor/visits";

export function VisitChart({ days }: { days: LiquorVisitDay[] | null }) {
  const [range, setRange] = useState<7 | 30>(30);
  const visible = days?.slice(-range) ?? [];
  const total = visible.reduce((sum, day) => sum + day.visits, 0);
  return (
    <section className="mb-8 rounded-2xl border border-zinc-200 bg-white p-4 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900" aria-label="위스키 방문자 수 추이">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">위스키 방문자 수 추이</h2>
        <div className="flex gap-1" aria-label="조회 기간">
          {([7, 30] as const).map((value) => (
            <button key={value} type="button" aria-pressed={range === value} onClick={() => setRange(value)}
              className={`rounded-lg px-3 py-2 text-xs font-bold ${range === value ? "bg-amber-500 text-zinc-950" : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"}`}>
              최근 {value}일
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">한국 시간 기준 · 세션당 1회 집계한 방문 수이며, 고유 사용자 수와는 달라요. 오늘은 현재까지의 수치입니다.</p>
      {days === null ? (
        <p role="alert" className="mt-6 text-sm text-zinc-500">방문 통계를 불러오지 못했어요. 잠시 후 새로고침해 주세요.</p>
      ) : (
        <>
          <dl className="my-6 flex flex-wrap gap-x-10 gap-y-3 text-sm">
            <div><dt className="text-zinc-500">오늘 방문</dt><dd className="mt-1 text-2xl font-bold">{(days.at(-1)?.visits ?? 0).toLocaleString("ko-KR")}회</dd></div>
            <div><dt className="text-zinc-500">최근 {range}일 방문</dt><dd className="mt-1 text-2xl font-bold">{total.toLocaleString("ko-KR")}회</dd></div>
          </dl>
          {total === 0 && <p className="mb-3 text-sm text-zinc-500">이 기간에 기록된 방문이 없습니다.</p>}
          <div className="min-w-0" role="img" aria-label={`최근 ${range}일 일별 방문 수 막대그래프. 합계 ${total}회. 아래 일별 방문 수 표에서 상세 값을 확인할 수 있습니다.`}>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={visible} margin={{ top: 8, right: 8, bottom: 5, left: -15 }} accessibilityLayer>
                <CartesianGrid strokeDasharray="3 3" stroke="#a1a1aa" strokeOpacity={0.3} vertical={false} />
                <XAxis dataKey="day" tickFormatter={(day: string) => day.slice(5).replace("-", "/")} tick={{ fontSize: 11 }} interval="preserveStartEnd" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: "#fff", color: "#18181b", borderRadius: 8 }} />
                <Bar dataKey="visits" name="방문 수" unit="회" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer text-zinc-500">일별 방문 수 보기</summary>
            <div className="mt-2 max-h-64 overflow-auto">
              <table className="w-full text-left"><caption className="sr-only">한국 날짜별 방문 수</caption>
                <thead><tr><th scope="col" className="py-2">날짜</th><th scope="col" className="text-right">방문 수</th></tr></thead>
                <tbody>{visible.map((day) => <tr key={day.day}><th scope="row" className="py-1 font-normal">{day.day}</th><td className="text-right">{day.visits.toLocaleString("ko-KR")}회</td></tr>)}</tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </section>
  );
}
