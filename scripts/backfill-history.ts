// 개발 단위 19번 — 서비스 초기, 추이 기록이 없을 때 최근 30일치를 미리 채우는 스크립트.
// PRD 예외 규칙: 소급 계산도 평소와 같은 방식(현재 승률 기반 10,000회)으로 하되,
// 그 날짜까지의 경기 결과만 사용한다.
//
// 아직 KBO 실제 과거 기록(11번)은 못 가져오므로, 오늘의 가짜 성적(lib/fake-rankings.ts)을
// 기준으로 "그날까지 대략 하루 한 경기씩 치렀다"고 가정해 과거 30일치를 거슬러 계산한다.
// 11번이 풀려 진짜 과거 기록을 가져올 수 있게 되면 이 파일의 recordsAsOf만 바꾸면 된다.
//
// 실행: npx tsx scripts/backfill-history.ts

import { saveDailyRankings } from "../lib/save-daily-rankings";
import { FAKE_TEAM_RECORDS, type FakeTeamRecord } from "../lib/fake-rankings";

const BACKFILL_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

function dateOffset(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * DAY_MS).toISOString().slice(0, 10);
}

function recordsAsOf(daysAgo: number) {
  return FAKE_TEAM_RECORDS.map((team: FakeTeamRecord) => {
    const totalGames = team.wins + team.losses + team.draws + team.remaining;
    const gamesPlayedToday = team.wins + team.losses + team.draws;
    const gamesPlayed = Math.max(0, gamesPlayedToday - daysAgo);

    const draws = Math.round(team.draws * (gamesPlayed / gamesPlayedToday));
    const decided = gamesPlayed - draws;
    const winRate = team.wins / (team.wins + team.losses);
    const wins = Math.round(winRate * decided);
    const losses = decided - wins;
    const remaining = totalGames - gamesPlayed;

    return { teamId: team.teamId, kboRank: team.kboRank, wins, losses, draws, remaining };
  });
}

async function main() {
  for (let daysAgo = BACKFILL_DAYS - 1; daysAgo >= 0; daysAgo--) {
    const date = dateOffset(daysAgo);
    const records = recordsAsOf(daysAgo);
    const result = await saveDailyRankings(records, date);
    console.log(date, result.status);
  }
}

main();
