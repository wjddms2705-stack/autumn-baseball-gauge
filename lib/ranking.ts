// 개발 단위 7번 — 표를 확률이 높은 순으로 줄 세우는 규칙.
// "진출 확정"은 항상 맨 위, "탈락 확정"은 항상 맨 아래로 취급하고,
// 그 사이는 확률(계산값) 내림차순으로 정렬한다.

import type { RankingRow } from "./build-rankings";

function probabilityRank(ranking: RankingRow): number {
  if (ranking.status === "confirmed_in") return Infinity;
  if (ranking.status === "confirmed_out") return -Infinity;
  return ranking.probability ?? 0;
}

export function getSortedRankings(rankings: RankingRow[]): RankingRow[] {
  return [...rankings].sort((a, b) => probabilityRank(b) - probabilityRank(a));
}
