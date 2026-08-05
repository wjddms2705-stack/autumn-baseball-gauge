// 개발 단위 9번 — 성적 데이터(가짜 또는 나중엔 실제 KBO 데이터)에
// 실제 시뮬레이션 확률(8번)을 연결해 화면에 뿌릴 최종 순위 데이터를 만든다.

import { simulateSeason, SIMULATION_COUNT, type TeamRecord } from "./simulate";

export type RankingRow = {
  teamId: string;
  kboRank: number;
  wins: number;
  losses: number;
  draws: number;
  remaining: number;
  /** 0~100 사이 확률(소수 가능). "진출 확정"/"탈락 확정"인 경우 null */
  probability: number | null;
  status: "confirmed_in" | "confirmed_out" | "calculated";
};

export function buildRankings(
  records: (TeamRecord & { kboRank: number })[]
): RankingRow[] {
  const results = simulateSeason(records);
  const resultByTeam = new Map(results.map((result) => [result.teamId, result]));

  return records.map((record) => {
    const result = resultByTeam.get(record.teamId)!;
    const status: RankingRow["status"] =
      result.playoffCount === SIMULATION_COUNT
        ? "confirmed_in"
        : result.playoffCount === 0
          ? "confirmed_out"
          : "calculated";

    return {
      teamId: record.teamId,
      kboRank: record.kboRank,
      wins: record.wins,
      losses: record.losses,
      draws: record.draws,
      remaining: record.remaining,
      probability: status === "calculated" ? result.probability : null,
      status,
    };
  });
}
