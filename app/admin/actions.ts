"use server";
// 개발 단위 12번 — 관리자 화면(/admin)의 서버 액션.
// 출입 코드 확인(로그인)은 app/api/admin/login/route.ts로 옮겼다 — Server Action의
// cookies().set()이 이 개발 환경에서 응답에 반영되지 않는 문제가 있어, 쿠키를 다루는
// 부분만 더 표준적인 Route Handler로 대체했다.

import { redirect } from "next/navigation";
import { TEAMS } from "@/lib/teams";
import { getCurrentRecords, saveCurrentRecords, type CurrentTeamRecord } from "@/lib/current-records";
import { saveDailyRankings } from "@/lib/save-daily-rankings";

const KBO_SEASON_GAMES = 144;

// 10개 구단 순위·승·패·무를 한 번에 입력받아 저장하고, 그 자리에서 바로 재계산한다.
// 잔여경기는 "144경기 - (승+패+무)"로 자동 계산한다 (KBO 정규시즌 구단당 144경기).
export async function saveTeamRecords(formData: FormData) {
  const asOfDate = formData.get("asOfDate");
  if (typeof asOfDate !== "string" || asOfDate.length === 0) {
    redirect("/admin?error=invalid");
  }

  const records: CurrentTeamRecord[] = [];
  for (const team of TEAMS) {
    const kboRank = Number(formData.get(`kboRank_${team.id}`));
    const wins = Number(formData.get(`wins_${team.id}`));
    const losses = Number(formData.get(`losses_${team.id}`));
    const draws = Number(formData.get(`draws_${team.id}`));

    const isValid =
      Number.isInteger(kboRank) &&
      kboRank >= 1 &&
      kboRank <= 10 &&
      Number.isInteger(wins) &&
      wins >= 0 &&
      Number.isInteger(losses) &&
      losses >= 0 &&
      Number.isInteger(draws) &&
      draws >= 0 &&
      wins + losses + draws <= KBO_SEASON_GAMES;

    if (!isValid) {
      redirect("/admin?error=invalid");
    }

    const remaining = KBO_SEASON_GAMES - (wins + losses + draws);
    records.push({ teamId: team.id, kboRank, wins, losses, draws, remaining });
  }

  await saveCurrentRecords(records);
  const result = await saveDailyRankings(records, asOfDate);

  if (result.status === "success") {
    redirect("/admin?refreshed=success");
  }
  if (result.status === "no_game") {
    redirect("/admin?refreshed=no_game");
  }
  if (result.status === "offseason") {
    redirect("/admin?refreshed=offseason");
  }
  redirect(`/admin?refreshed=fail&refreshMessage=${encodeURIComponent(result.message)}`);
}

// "지금 갱신" — 새 입력 없이, 마지막으로 저장된 성적을 오늘 날짜로 다시 계산한다.
// (23:30 자동 실행과 동일한 동작)
export async function runManualUpdate() {
  const records = await getCurrentRecords();
  if (!records) {
    redirect(
      `/admin?refreshed=fail&refreshMessage=${encodeURIComponent("먼저 팀 기록을 입력해주세요")}`
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const result = await saveDailyRankings(records, today);

  if (result.status === "success") {
    redirect("/admin?refreshed=success");
  }
  if (result.status === "no_game") {
    redirect("/admin?refreshed=no_game");
  }
  if (result.status === "offseason") {
    redirect("/admin?refreshed=offseason");
  }
  redirect(`/admin?refreshed=fail&refreshMessage=${encodeURIComponent(result.message)}`);
}
