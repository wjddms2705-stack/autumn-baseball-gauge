// 개발 단위 13·17·22번 — 계산한 확률을 날짜별로 Supabase에 저장해 기록이 쌓이게 한다.
// DESIGN.md 2절 [처리] 0~8단계: 시즌 여부 판정 → 경기 유무 확인 → 검산 → 저장 → 갱신 이력 기록.

import { getSupabaseServerClient } from "./supabase";
import { buildRankings } from "./build-rankings";
import type { TeamRecord } from "./simulate";

type Supabase = ReturnType<typeof getSupabaseServerClient>;

const CHECKSUM_TOLERANCE = 1; // ±1%p (PRD 성공 기준)

export type SaveResult =
  | { status: "success"; date: string; teamCount: number }
  | { status: "no_game"; date: string }
  | { status: "offseason"; date: string }
  | { status: "fail"; date: string; message: string };

// 시즌 여부는 날짜가 아니라 잔여 경기 수로 판단한다 (PRD: 날짜를 코드에 하드코딩하지 않는다).
function getSeasonStatus(
  records: TeamRecord[]
): "in_season" | "season_over" | "preseason" {
  if (records.every((team) => team.remaining === 0)) return "season_over";
  if (records.every((team) => team.wins + team.losses + team.draws === 0)) {
    return "preseason";
  }
  return "in_season";
}

function effectiveProbability(status: string, probability: number | null): number {
  if (status === "confirmed_in") return 100;
  if (status === "confirmed_out") return 0;
  return probability ?? 0;
}

type SavedRecord = { wins: number; losses: number; draws: number; remaining: number };

async function getLatestSavedRecords(
  supabase: Supabase
): Promise<{ date: string; records: Map<string, SavedRecord> } | null> {
  const { data: latest } = await supabase
    .from("team_probabilities")
    .select("date")
    .order("date", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!latest) return null;

  const { data: rows } = await supabase
    .from("team_probabilities")
    .select("team_id, wins, losses, draws, remaining")
    .eq("date", latest.date);

  if (!rows) return null;

  const records = new Map(
    rows.map((row) => [
      row.team_id,
      { wins: row.wins, losses: row.losses, draws: row.draws, remaining: row.remaining },
    ])
  );
  return { date: latest.date, records };
}

// 어제 저장한 성적과 오늘 넘어온 성적이 팀마다 완전히 같으면, 그사이 경기가 없었다고 본다.
function isSameAsLastSaved(
  incoming: (TeamRecord & { kboRank: number })[],
  saved: Map<string, SavedRecord>
): boolean {
  if (incoming.length !== saved.size) return false;
  return incoming.every((team) => {
    const prev = saved.get(team.teamId);
    return (
      prev !== undefined &&
      prev.wins === team.wins &&
      prev.losses === team.losses &&
      prev.draws === team.draws &&
      prev.remaining === team.remaining
    );
  });
}

export async function saveDailyRankings(
  records: (TeamRecord & { kboRank: number })[],
  date: string
): Promise<SaveResult> {
  const supabase = getSupabaseServerClient();

  // 0. 시즌 여부 판정 — 시즌 중이 아니면 계산 자체를 생략한다.
  const seasonStatus = getSeasonStatus(records);
  if (seasonStatus !== "in_season") {
    await supabase.from("update_logs").upsert(
      { date, status: "offseason", message: null },
      { onConflict: "date" }
    );
    return { status: "offseason", date };
  }

  // 1. 경기 유무 확인 — 같은 날짜를 다시 실행하는 경우(재실행)는 그대로 재계산한다.
  const previous = await getLatestSavedRecords(supabase);
  if (previous && previous.date !== date && isSameAsLastSaved(records, previous.records)) {
    await supabase.from("update_logs").upsert(
      { date, status: "no_game", message: null },
      { onConflict: "date" }
    );
    return { status: "no_game", date };
  }

  const rankings = buildRankings(records);

  const sum = rankings.reduce(
    (acc, r) => acc + effectiveProbability(r.status, r.probability),
    0
  );

  if (Math.abs(sum - 500) > CHECKSUM_TOLERANCE) {
    const message = `검산 실패: 확률 합계 ${sum.toFixed(2)}% (500%±${CHECKSUM_TOLERANCE}%p 기준 벗어남)`;
    await supabase.from("update_logs").upsert(
      { date, status: "fail", message },
      { onConflict: "date" }
    );
    return { status: "fail", date, message };
  }

  const rows = rankings.map((r) => ({
    date,
    team_id: r.teamId,
    kbo_rank: r.kboRank,
    wins: r.wins,
    losses: r.losses,
    draws: r.draws,
    remaining: r.remaining,
    probability: r.probability,
    status: r.status,
  }));

  const { error: upsertError } = await supabase
    .from("team_probabilities")
    .upsert(rows, { onConflict: "date,team_id" });

  if (upsertError) {
    const message = `저장 실패: ${upsertError.message}`;
    await supabase.from("update_logs").upsert(
      { date, status: "fail", message },
      { onConflict: "date" }
    );
    return { status: "fail", date, message };
  }

  await supabase.from("update_logs").upsert(
    { date, status: "success", message: null },
    { onConflict: "date" }
  );

  return { status: "success", date, teamCount: rankings.length };
}
