// 개발 단위 14번 — 메인 화면이 매번 새로 계산하지 않고, Supabase에 저장된
// "가장 최근 날짜"의 확률을 읽어오도록 한다 (DESIGN.md 2절 [출력] 참고).

import { getSupabaseServerClient } from "./supabase";
import type { RankingRow } from "./build-rankings";

export type LatestRankings = {
  date: string; // YYYY-MM-DD
  rankings: RankingRow[];
};

export async function getLatestRankings(): Promise<LatestRankings | null> {
  const supabase = getSupabaseServerClient();

  const { data: latest } = await supabase
    .from("team_probabilities")
    .select("date")
    .order("date", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!latest) return null;

  const { data: rows, error } = await supabase
    .from("team_probabilities")
    .select("team_id, kbo_rank, wins, losses, draws, remaining, probability, status")
    .eq("date", latest.date);

  if (error || !rows) return null;

  const rankings: RankingRow[] = rows.map((row) => ({
    teamId: row.team_id,
    kboRank: row.kbo_rank,
    wins: row.wins,
    losses: row.losses,
    draws: row.draws,
    remaining: row.remaining,
    probability: row.probability === null ? null : Number(row.probability),
    status: row.status,
  }));

  return { date: latest.date, rankings };
}
