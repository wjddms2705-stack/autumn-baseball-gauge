// 개발 단위 13번 — Supabase 서버 전용 클라이언트.
// SUPABASE_SERVICE_ROLE_KEY는 절대 브라우저로 내려가면 안 되므로,
// 이 파일은 서버 코드(API 라우트 등)에서만 import한다.

import { createClient } from "@supabase/supabase-js";

export function getSupabaseServerClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY가 .env에 설정되어 있지 않습니다.");
  }

  return createClient(url, key, { auth: { persistSession: false } });
}
