// 개발 단위 19번 전용 — 서비스 초기 30일치 추이를 미리 채우는 소급 계산(scripts/backfill-history.ts)에만
// 쓰는 가짜 성적이다. 실제 화면·자동 갱신은 이제 lib/current-records.ts(관리자가 입력한 실제 값)를 쓴다.

export type FakeTeamRecord = {
  /** lib/teams.ts의 Team.id 참조 */
  teamId: string;
  kboRank: number;
  wins: number;
  losses: number;
  draws: number;
  remaining: number;
};

export const FAKE_TEAM_RECORDS: FakeTeamRecord[] = [
  { teamId: "lg", kboRank: 1, wins: 82, losses: 40, draws: 2, remaining: 20 },
  { teamId: "kt", kboRank: 2, wins: 78, losses: 40, draws: 2, remaining: 24 },
  { teamId: "ssg", kboRank: 3, wins: 75, losses: 43, draws: 2, remaining: 24 },
  { teamId: "doosan", kboRank: 4, wins: 65, losses: 55, draws: 2, remaining: 22 },
  { teamId: "hanwha", kboRank: 5, wins: 64, losses: 56, draws: 2, remaining: 22 },
  { teamId: "lotte", kboRank: 6, wins: 63, losses: 57, draws: 2, remaining: 22 },
  { teamId: "kiwoom", kboRank: 7, wins: 60, losses: 60, draws: 2, remaining: 22 },
  { teamId: "kia", kboRank: 8, wins: 58, losses: 62, draws: 2, remaining: 22 },
  { teamId: "samsung", kboRank: 9, wins: 55, losses: 65, draws: 2, remaining: 22 },
  { teamId: "nc", kboRank: 10, wins: 40, losses: 80, draws: 2, remaining: 22 },
];
