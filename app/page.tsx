// 개발 단위 14·16·17·22번 — Supabase에 저장된 가장 최근 날짜의 확률을 읽어와
// "○월 ○일 경기까지 반영" 기준일과 함께 보여준다.
// 가장 최근 갱신 시도가 실패였다면(마지막 성공 값은 그대로 보여주면서) 안내 띠를 띄우고,
// 경기가 없어 재계산을 건너뛴 날이면 기준일 옆에 "변동 없음"을 덧붙인다.
// 정규시즌이 아니면 순위표 대신 "다음 시즌 준비 중입니다" 안내만 보여준다(직전 시즌 결과 없음).

import RankingTable from "./components/RankingTable";
import MyTeamPicker from "./components/MyTeamPicker";
import SourceFooter from "./components/SourceFooter";
import { getLatestRankings } from "@/lib/get-latest-rankings";
import { getLatestUpdateLog } from "@/lib/get-update-logs";
import { formatAsOfDate, formatMonthDay } from "@/lib/format";

export default async function Home() {
  const [latest, latestLog] = await Promise.all([
    getLatestRankings(),
    getLatestUpdateLog(),
  ]);

  if (latestLog?.status === "offseason") {
    return (
      <main>
        <h1>가을야구 게이지 ⚾</h1>
        <p className="admin-notice">다음 시즌 준비 중입니다.</p>
        <SourceFooter />
      </main>
    );
  }

  const showFailureBanner = latest !== null && latestLog?.status === "fail";
  const showNoGameNote = latestLog?.status === "no_game";

  return (
    <main>
      {showFailureBanner && (
        <p className="update-banner">
          데이터를 갱신하지 못했습니다. {formatMonthDay(latest!.date)} 기준 정보입니다.
        </p>
      )}
      <h1>가을야구 게이지 ⚾</h1>
      <MyTeamPicker />
      {latest ? (
        <>
          <p className="as-of-date">
            {formatAsOfDate(latest.date)}
            {showNoGameNote && " · 변동 없음"}
          </p>
          <RankingTable rankings={latest.rankings} />
        </>
      ) : (
        <p className="admin-notice">
          아직 저장된 데이터가 없습니다. 관리자 화면(/admin)에서 먼저 기록을 저장해주세요.
        </p>
      )}
      <SourceFooter />
    </main>
  );
}
