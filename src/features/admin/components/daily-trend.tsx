"use client";

import { useId, useState } from "react";

/** Only the measured health series is plotted; other services do not share this data source. */
export function DailyTrend({ values, endDate }: { values?: number[]; endDate: string }) {
  const [period, setPeriod] = useState(7);
  const fillId = useId();
  const selected = values?.slice(-period) ?? [];
  const max = Math.max(4, ...selected);
  const ceiling = Math.ceil(max / 4) * 4;
  const points = selected.map((value, i) => [48 + i * 540 / Math.max(1, selected.length - 1), 180 - value / ceiling * 154]);
  const line = points.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const dates = selected.map((_, i) => {
    const date = new Date(`${endDate}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - selected.length + 1 + i);
    return `${String(date.getUTCMonth() + 1).padStart(2, "0")}.${String(date.getUTCDate()).padStart(2, "0")}`;
  });
  return <section className="admin-panel">
    <div className="admin-panel-head"><div><h2>헬쑤 접속 추이</h2><p className="admin-panel-sub">한국 날짜 기준 · 일간 로그인 사용자</p></div><div className="admin-trend-period" aria-label="접속 추이 기간">{[7, 30].map(days => <button key={days} type="button" aria-pressed={period === days} onClick={() => setPeriod(days)}>{days}일</button>)}</div></div>
    {selected.length ? <>
      <div className="admin-trend-graph"><svg viewBox="0 0 610 220" role="img" aria-label={`최근 ${selected.length}일 헬쑤 일간 접속. 오늘 ${selected.at(-1)?.toLocaleString("ko-KR")}명.`}>
        <defs><linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#72ad8e" stopOpacity=".2" /><stop offset="1" stopColor="#72ad8e" stopOpacity="0" /></linearGradient></defs>
        {[0, 1, 2, 3, 4].map(i => <g key={i}><line x1="48" x2="588" y1={26 + i * 38.5} y2={26 + i * 38.5} stroke="var(--stroke)" strokeDasharray="3 5" /><text x="38" y={30 + i * 38.5} textAnchor="end">{(ceiling * (4 - i) / 4).toLocaleString("ko-KR")}</text></g>)}
        <path d={`${line}L${points.at(-1)?.[0]},180L48,180Z`} fill={`url(#${fillId})`} />
        <path d={line} fill="none" stroke="#589f7c" strokeWidth="2.5" strokeLinejoin="round" />
        {points.map(([x,y],i) => <circle key={i} cx={x} cy={y} r={period === 7 ? 3 : 2} fill="var(--surface)" stroke="#589f7c" strokeWidth="1.5"><title>{`${dates[i]} · ${selected[i]}명`}</title></circle>)}
        {dates.map((date, i) => (i === 0 || i === dates.length - 1 || i % Math.ceil(dates.length / 5) === 0) && <text key={i} x={points[i][0]} y="210" textAnchor={i === 0 ? "start" : i === dates.length - 1 ? "end" : "middle"}>{date}</text>)}
      </svg></div>
      <div className="admin-trend-summary"><span>오늘 접속<b>{selected.at(-1)?.toLocaleString("ko-KR")}명</b></span><span>기간 내 일평균<b>{Math.round(selected.reduce((sum, n) => sum + n, 0) / selected.length).toLocaleString("ko-KR")}명</b></span></div>
    </> : <div className="admin-trend-empty" role="status">접속 추이를 불러오지 못했어요.<br />잠시 후 새로고침해 주세요.</div>}
  </section>;
}
