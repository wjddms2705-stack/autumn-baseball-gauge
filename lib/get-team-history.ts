// 개발 단위 20번 — 팀 상세 화면의 7일 추이 그래프에 쓸 데이터를 읽어온다.

import { getSupabaseServerClient } from "./supabase";

export type HistoryPoint = { date: string; probability: number };

export async function getTeamHistory(teamId: string, days = 7): Promise<HistoryPoint[]> {
  const supabase = getSupabaseServerClient();
  const { data } = await supabase
    .from("team_probabilities")
    .select("date, probability, status")
    .eq("team_id", teamId)
    .order("date", { ascending: false })
    .limit(days);

  if (!data) return [];

  return data
    .reverse()
    .map((row) => ({
      date: row.date,
      probability:
        row.status === "confirmed_in"
          ? 100
          : row.status === "confirmed_out"
            ? 0
            : Number(row.probability),
    }));
}
