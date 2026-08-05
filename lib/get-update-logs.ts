// 개발 단위 16번 — 갱신 성공/실패 이력을 Supabase update_logs에서 읽어온다.

import { getSupabaseServerClient } from "./supabase";

export type UpdateLogEntry = {
  date: string;
  status: "success" | "fail" | "no_game" | "offseason";
  message: string | null;
};

export async function getLatestUpdateLog(): Promise<UpdateLogEntry | null> {
  const supabase = getSupabaseServerClient();
  const { data } = await supabase
    .from("update_logs")
    .select("date, status, message")
    .order("date", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data;
}

export async function getRecentUpdateLogs(limit = 14): Promise<UpdateLogEntry[]> {
  const supabase = getSupabaseServerClient();
  const { data } = await supabase
    .from("update_logs")
    .select("date, status, message")
    .order("date", { ascending: false })
    .limit(limit);

  return data ?? [];
}
