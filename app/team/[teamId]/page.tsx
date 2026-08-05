// 개발 단위 18·20·21번 — 팀 상세 화면. 현재 확률·전날 대비 증감·7일 추이 그래프를 보여준다.

import { notFound } from "next/navigation";
import Link from "next/link";
import { getLatestRankings } from "@/lib/get-latest-rankings";
import { getTeamHistory } from "@/lib/get-team-history";
import { getLatestUpdateLog } from "@/lib/get-update-logs";
import { getTeam } from "@/lib/teams";
import { formatProbability, formatAsOfDate, formatDelta } from "@/lib/format";
import TrendChart from "@/app/components/TrendChart";

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ teamId: string }>;
}) {
  const { teamId } = await params;
  const team = getTeam(teamId);
  if (!team) notFound();

  const [latest, history, latestLog] = await Promise.all([
    getLatestRankings(),
    getTeamHistory(teamId),
    getLatestUpdateLog(),
  ]);
  const ranking = latest?.rankings.find((r) => r.teamId === teamId);

  // 경기가 없던 날은 숫자 증감(+0%p) 대신 "변동 없음"으로 적는다 (PRD 예외 규칙).
  const isNoGameDay = latestLog?.status === "no_game";
  const deltaText =
    !isNoGameDay && history.length >= 2
      ? formatDelta(history[history.length - 1].probability - history[history.length - 2].probability)
      : null;

  return (
    <main>
      <Link href="/" className="back-link">
        ← 목록으로
      </Link>
      <h1>{team.name}</h1>

      {latest && ranking ? (
        <>
          <p className="current-probability">
            현재 확률 {formatProbability(ranking)}
            {isNoGameDay && <span className="delta"> · 변동 없음</span>}
            {deltaText && <span className="delta"> · 전날 대비 {deltaText}</span>}
          </p>

          {history.length >= 2 ? (
            <TrendChart data={history} />
          ) : (
            <p className="admin-notice">데이터를 모으는 중입니다.</p>
          )}

          <p className="as-of-date">{formatAsOfDate(latest.date)}</p>
        </>
      ) : (
        <p className="admin-notice">아직 저장된 데이터가 없습니다.</p>
      )}
    </main>
  );
}
