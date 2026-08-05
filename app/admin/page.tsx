// 개발 단위 12번 — 자동 수집(11번)이 막혔을 때(10-1번 확인 결과) 쓸 직접 입력 화면.
// 로그인 기능(비범위) 대신, .env의 출입 코드 하나로 접근을 막는다.
// 10개 구단을 한 화면에서 한 번에 입력하고, 저장과 동시에 바로 재계산한다.

import { cookies } from "next/headers";
import { TEAMS } from "@/lib/teams";
import { getCurrentRecords } from "@/lib/current-records";
import { getRecentUpdateLogs } from "@/lib/get-update-logs";
import { formatMonthDay } from "@/lib/format";
import { saveTeamRecords, runManualUpdate } from "./actions";

const STATUS_LABEL: Record<string, string> = {
  success: "성공",
  fail: "실패",
  no_game: "변동 없음",
  offseason: "비시즌",
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    refreshed?: string;
    refreshMessage?: string;
  }>;
}) {
  const params = await searchParams;
  const store = await cookies();
  const isAuthed = store.get("admin_token")?.value === process.env.ADMIN_TOKEN;

  if (!isAuthed) {
    return (
      <main>
        <h1>가을야구 게이지 — 직접 입력</h1>
        <form action="/api/admin/login" method="POST" className="admin-form">
          <label>
            출입 코드
            <input type="password" name="code" required autoFocus />
          </label>
          <button type="submit">확인</button>
        </form>
        {params.error && <p className="admin-error">출입 코드가 올바르지 않습니다.</p>}
      </main>
    );
  }

  const [currentRecords, updateLogs] = await Promise.all([
    getCurrentRecords(),
    getRecentUpdateLogs(),
  ]);
  const recordByTeam = new Map((currentRecords ?? []).map((r) => [r.teamId, r]));
  const today = new Date().toISOString().slice(0, 10);

  return (
    <main>
      <h1>팀별 기록 직접 입력</h1>
      <p className="admin-notice">
        KBO 공식 홈페이지의 "팀 순위" 화면을 보면서 10개 구단을 한 번에 입력하세요.
        잔여경기는 144경기 기준으로 자동 계산됩니다.
      </p>

      <form action={saveTeamRecords} className="admin-form">
        <label>
          기준일(이 순위표가 반영된 날짜)
          <input type="date" name="asOfDate" defaultValue={today} required />
        </label>

        <table className="admin-record-table">
          <thead>
            <tr>
              <th>팀</th>
              <th>순위</th>
              <th>승</th>
              <th>패</th>
              <th>무</th>
            </tr>
          </thead>
          <tbody>
            {TEAMS.map((team) => {
              const record = recordByTeam.get(team.id);
              return (
                <tr key={team.id}>
                  <td>{team.name}</td>
                  <td>
                    <input
                      type="number"
                      name={`kboRank_${team.id}`}
                      min={1}
                      max={10}
                      defaultValue={record?.kboRank}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      name={`wins_${team.id}`}
                      min={0}
                      defaultValue={record?.wins}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      name={`losses_${team.id}`}
                      min={0}
                      defaultValue={record?.losses}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      name={`draws_${team.id}`}
                      min={0}
                      defaultValue={record?.draws}
                      required
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <button type="submit">저장하고 다시 계산</button>
      </form>

      {params.error === "invalid" && (
        <p className="admin-error">입력값을 다시 확인해주세요.</p>
      )}

      <h2>갱신 이력</h2>
      <form action={runManualUpdate} className="admin-form">
        <button type="submit">지금 갱신</button>
      </form>
      <p className="admin-notice">
        "지금 갱신"은 새 입력 없이 위에 마지막으로 저장된 성적을 오늘 날짜로 다시 계산합니다.
      </p>
      {params.refreshed === "success" && (
        <p className="admin-notice">방금 갱신되어 저장됐습니다.</p>
      )}
      {params.refreshed === "no_game" && (
        <p className="admin-notice">직전 저장과 성적이 같아 "변동 없음"으로 기록했습니다.</p>
      )}
      {params.refreshed === "offseason" && (
        <p className="admin-notice">
          잔여 경기 수 기준으로 시즌 중이 아니라고 판단해 "비시즌"으로 기록했습니다.
        </p>
      )}
      {params.refreshed === "fail" && (
        <p className="admin-error">
          갱신에 실패했습니다{params.refreshMessage ? `: ${params.refreshMessage}` : ""}
        </p>
      )}
      <p className="admin-notice">
        23:30 자동 실행은 Vercel에 배포한 뒤(25번)부터 동작합니다.
      </p>

      {updateLogs.length === 0 ? (
        <p className="admin-notice">아직 갱신 이력이 없습니다.</p>
      ) : (
        <ul className="update-log-list">
          {updateLogs.map((log) => (
            <li key={log.date}>
              <span className="log-date">{formatMonthDay(log.date)}</span>
              <span className={`log-status--${log.status}`}>
                {STATUS_LABEL[log.status] ?? log.status}
              </span>
              {log.message && <span>— {log.message}</span>}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
