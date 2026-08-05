"use client";
// 개발 단위 20번 — 최근 7일 확률 추이 그래프 1개만 그린다 (PRD: 차트 여러 개 금지).

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { formatMonthDay } from "@/lib/format";
import type { HistoryPoint } from "@/lib/get-team-history";

export default function TrendChart({ data }: { data: HistoryPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
        <XAxis dataKey="date" tickFormatter={formatMonthDay} minTickGap={24} />
        <YAxis domain={[-5, 105]} ticks={[0, 25, 50, 75, 100]} unit="%" width={48} />
        <Tooltip
          labelFormatter={(value) => formatMonthDay(String(value))}
          formatter={(value) => [`${value}%`, "확률"]}
        />
        <Line type="monotone" dataKey="probability" stroke="#222" dot={false} strokeWidth={2} />
      </LineChart>
    </ResponsiveContainer>
  );
}
