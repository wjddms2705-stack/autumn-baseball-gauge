// 개발 단위 8번 — 현재 승률로 남은 경기를 10,000번 가상으로 치러 진출 확률을 구한다.
// PRD 5절 "확률 계산 방식" 규칙을 그대로 따른다:
//  - 승패는 그 팀의 현재 승률로만 결정 (상대 전력·홈/원정 반영 안 함)
//  - 승률은 무승부를 제외하고 계산 (승 ÷ (승+패))
//  - 가상 경기는 승/패만 나오고 무승부는 없다
//  - 5위 자리에 동률이 나오면 무작위로 한 팀만 진출 처리
//  - 10,000회 중 5위 안에 든 비율이 그 팀의 진출 확률

export const SIMULATION_COUNT = 10000;
const PLAYOFF_SPOTS = 5;

export type TeamRecord = {
  teamId: string;
  wins: number;
  losses: number;
  /** 무승부는 승률 계산에 쓰지 않지만, 참고용으로 함께 들고 다닌다 */
  draws: number;
  remaining: number;
};

export type SimulationResult = {
  teamId: string;
  /** 10,000회 중 5위 안에 든 횟수 */
  playoffCount: number;
  /** 0~100 사이 진출 확률 (playoffCount / 10,000 * 100) */
  probability: number;
};

function currentWinRate(team: TeamRecord): number {
  const decided = team.wins + team.losses;
  return decided === 0 ? 0 : team.wins / decided;
}

/** Fisher-Yates 셔플. 동률 팀의 순서를 무작위로 섞어 두기 위해 사용한다. */
function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function simulateSeason(teams: TeamRecord[]): SimulationResult[] {
  const winRates = new Map(teams.map((team) => [team.teamId, currentWinRate(team)]));
  const playoffCounts = new Map(teams.map((team) => [team.teamId, 0]));

  for (let trial = 0; trial < SIMULATION_COUNT; trial++) {
    const finalRecords = teams.map((team) => {
      const rate = winRates.get(team.teamId)!;
      let wins = team.wins;
      for (let game = 0; game < team.remaining; game++) {
        if (Math.random() < rate) wins++;
      }
      const losses = team.wins + team.losses + team.remaining - wins;
      const winRate = wins / (wins + losses || 1);
      return { teamId: team.teamId, winRate };
    });

    // 동률 처리: 먼저 무작위로 섞은 뒤 승률 내림차순으로 안정 정렬하면
    // 승률이 같은 팀끼리는 섞인 순서(=무작위 순서)가 그대로 유지된다.
    const ranked = shuffle(finalRecords).sort((a, b) => b.winRate - a.winRate);

    for (let rank = 0; rank < PLAYOFF_SPOTS; rank++) {
      const teamId = ranked[rank].teamId;
      playoffCounts.set(teamId, playoffCounts.get(teamId)! + 1);
    }
  }

  return teams.map((team) => {
    const playoffCount = playoffCounts.get(team.teamId)!;
    return {
      teamId: team.teamId,
      playoffCount,
      probability: (playoffCount / SIMULATION_COUNT) * 100,
    };
  });
}
