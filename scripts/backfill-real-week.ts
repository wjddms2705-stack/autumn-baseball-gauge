// 사용자가 KBO 공식 홈페이지에서 직접 캡처해 준 "일자별 팀 순위" 화면(7/26~8/1)을
// 그대로 옮겨 실제 데이터로 추이 기록을 다시 채우는 일회성 스크립트.
// 이미 있던 가짜(목업) 백필 값을 같은 날짜에 upsert로 덮어쓴다.
// 실행: npx tsx scripts/backfill-real-week.ts

import { saveDailyRankings } from "../lib/save-daily-rankings";
import type { TeamRecord } from "../lib/simulate";

const KBO_SEASON_GAMES = 144;

type Row = [teamId: string, kboRank: number, wins: number, losses: number, draws: number];

// KBO 공식 홈페이지 "일자별 팀 순위" 캡처를 그대로 옮긴 값.
const DAILY_DATA: { date: string; rows: Row[] }[] = [
  {
    date: "2026-07-26",
    rows: [
      ["samsung", 1, 57, 35, 2],
      ["kt", 2, 53, 36, 2],
      ["lg", 3, 53, 41, 0],
      ["kia", 4, 50, 44, 2],
      ["doosan", 5, 48, 44, 3],
      ["hanwha", 6, 44, 45, 3],
      ["nc", 7, 42, 47, 2],
      ["lotte", 8, 41, 51, 2],
      ["ssg", 9, 36, 56, 4],
      ["kiwoom", 10, 35, 60, 2],
    ],
  },
  // 7/27(월)은 KBO 정규시즌 경기가 없는 날 — 저장하면 자동으로 "변동 없음" 처리된다.
  {
    date: "2026-07-27",
    rows: [
      ["samsung", 1, 57, 35, 2],
      ["kt", 2, 53, 36, 2],
      ["lg", 3, 53, 41, 0],
      ["kia", 4, 50, 44, 2],
      ["doosan", 5, 48, 44, 3],
      ["hanwha", 6, 44, 45, 3],
      ["nc", 7, 42, 47, 2],
      ["lotte", 8, 41, 51, 2],
      ["ssg", 9, 36, 56, 4],
      ["kiwoom", 10, 35, 60, 2],
    ],
  },
  {
    date: "2026-07-28",
    rows: [
      ["samsung", 1, 58, 35, 2],
      ["kt", 2, 54, 36, 2],
      ["lg", 3, 54, 41, 0],
      ["doosan", 4, 49, 44, 3],
      ["kia", 5, 50, 45, 2],
      ["hanwha", 6, 44, 46, 3],
      ["nc", 7, 42, 48, 2],
      ["lotte", 8, 42, 51, 2],
      ["ssg", 9, 36, 57, 4],
      ["kiwoom", 10, 35, 61, 2],
    ],
  },
  {
    date: "2026-07-29",
    rows: [
      ["samsung", 1, 58, 36, 2],
      ["kt", 2, 55, 36, 2],
      ["lg", 3, 54, 42, 0],
      ["kia", 4, 51, 45, 2],
      ["doosan", 5, 49, 45, 3],
      ["hanwha", 6, 45, 46, 3],
      ["nc", 7, 42, 49, 2],
      ["lotte", 8, 42, 52, 2],
      ["ssg", 9, 37, 57, 4],
      ["kiwoom", 10, 36, 61, 2],
    ],
  },
  {
    date: "2026-07-30",
    rows: [
      ["samsung", 1, 58, 37, 2],
      ["kt", 2, 56, 36, 2],
      ["lg", 3, 55, 42, 0],
      ["kia", 4, 52, 45, 2],
      ["doosan", 5, 50, 45, 3],
      ["hanwha", 6, 46, 46, 3],
      ["nc", 7, 42, 50, 2],
      ["lotte", 8, 42, 53, 2],
      ["ssg", 9, 37, 58, 4],
      ["kiwoom", 10, 36, 62, 2],
    ],
  },
  {
    date: "2026-07-31",
    rows: [
      ["samsung", 1, 59, 37, 2],
      ["kt", 2, 57, 36, 2],
      ["lg", 3, 55, 43, 0],
      ["doosan", 4, 51, 45, 3],
      ["kia", 5, 52, 46, 2],
      ["hanwha", 6, 46, 47, 3],
      ["nc", 7, 43, 50, 2],
      ["lotte", 8, 42, 54, 2],
      ["ssg", 9, 37, 59, 4],
      ["kiwoom", 10, 37, 62, 2],
    ],
  },
  {
    date: "2026-08-01",
    rows: [
      ["kt", 1, 58, 36, 2],
      ["samsung", 2, 59, 37, 2],
      ["lg", 3, 55, 43, 1],
      ["doosan", 4, 51, 45, 4],
      ["kia", 5, 52, 46, 2],
      ["hanwha", 6, 46, 48, 3],
      ["nc", 7, 43, 50, 2],
      ["lotte", 8, 42, 54, 2],
      ["ssg", 9, 38, 59, 4],
      ["kiwoom", 10, 37, 63, 2],
    ],
  },
  {
    date: "2026-08-02",
    rows: [
      ["kt", 1, 59, 36, 2],
      ["samsung", 2, 59, 38, 2],
      ["lg", 3, 55, 44, 1],
      ["doosan", 4, 52, 45, 4],
      ["kia", 5, 52, 46, 2],
      ["hanwha", 6, 46, 49, 3],
      ["nc", 7, 43, 50, 2],
      ["lotte", 8, 43, 54, 2],
      ["ssg", 9, 38, 60, 4],
      ["kiwoom", 10, 38, 63, 2],
    ],
  },
  // 8/4는 기존에 "8월2일"로 잘못 저장돼 있던 값(KBO 사이트 날짜 표시 오류) — 별도 스크립트로 날짜만 정정한다.
];

async function main() {
  for (const { date, rows } of DAILY_DATA) {
    const records: (TeamRecord & { kboRank: number })[] = rows.map(
      ([teamId, kboRank, wins, losses, draws]) => ({
        teamId,
        kboRank,
        wins,
        losses,
        draws,
        remaining: KBO_SEASON_GAMES - (wins + losses + draws),
      })
    );

    const result = await saveDailyRankings(records, date);
    console.log(date, result.status, "message" in result ? result.message : "");
  }
}

main();
