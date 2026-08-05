// 개발 단위 6번 — 확률을 화면에 어떻게 적을지 정하는 규칙.
// PRD 5절 Must-1: 정수 %로만 표시, 1% 미만은 <1%, 99% 초과는 >99%,
// 확정(진출/탈락)인 경우에는 %가 아니라 "진출 확정"/"탈락 확정"으로 적는다.

import type { RankingRow } from "./build-rankings";

export function formatProbability(
  ranking: Pick<RankingRow, "probability" | "status">
): string {
  if (ranking.status === "confirmed_in") return "진출 확정";
  if (ranking.status === "confirmed_out") return "탈락 확정";

  const value = ranking.probability ?? 0;
  if (value < 1) return "<1%";
  if (value > 99) return ">99%";
  return `${Math.round(value)}%`;
}

// 개발 단위 14·16번 — "YYYY-MM-DD"를 "○월 ○일" 형태로 바꾼다.
export function formatMonthDay(date: string): string {
  const [, month, day] = date.split("-");
  return `${Number(month)}월 ${Number(day)}일`;
}

export function formatAsOfDate(date: string): string {
  return `${formatMonthDay(date)} 경기까지 반영`;
}

// 개발 단위 21번 — 전날 대비 증감을 "+3%p"/"-2%p" 형태로 바꾼다.
export function formatDelta(delta: number): string {
  const rounded = Math.round(delta);
  if (rounded > 0) return `+${rounded}%p`;
  if (rounded < 0) return `${rounded}%p`;
  return "+0%p";
}
