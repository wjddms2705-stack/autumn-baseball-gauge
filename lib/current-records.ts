// 관리자가 입력한 "지금 KBO 공식 순위표" 스냅샷. 자동 갱신(cron)·"지금 갱신" 버튼이
// 여기 저장된 값을 읽어 그날의 확률을 계산한다. 12번(직접 입력)이 실제로 화면에
// 반영되도록 만드는 핵심 저장소 — 관리자가 새로 저장하기 전까지는 이전 값을 그대로 쓴다.

import { getSupabaseServerClient } from "./supabase";
import type { TeamRecord } from "./simulate";

export type CurrentTeamRecord = TeamRecord & { kboRank: number };

export async function getCurrentRecords(): Promise<CurrentTeamRecord[] | null> {
  const supabase = getSupabaseServerClient();
  const { data } = await supabase
    .from("current_team_records")
    .select("team_id, kbo_rank, wins, losses, draws, remaining")
    .order("kbo_rank", { ascending: true });

  if (!data || data.length === 0) return null;

  return data.map((row) => ({
    teamId: row.team_id,
    kboRank: row.kbo_rank,
    wins: row.wins,
    losses: row.losses,
    draws: row.draws,
    remaining: row.remaining,
  }));
}

export async function saveCurrentRecords(records: CurrentTeamRecord[]): Promise<void> {
  const supabase = getSupabaseServerClient();
  const rows = records.map((r) => ({
    team_id: r.teamId,
    kbo_rank: r.kboRank,
    wins: r.wins,
    losses: r.losses,
    draws: r.draws,
    remaining: r.remaining,
    updated_at: new Date().toISOString(),
  }));

  await supabase.from("current_team_records").upsert(rows, { onConflict: "team_id" });
}
