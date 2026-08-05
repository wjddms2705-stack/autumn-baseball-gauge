// 개발 단위 15번 — 매일 23:30 Vercel Cron이 이 API를 자동으로 호출한다.
// Vercel Cron은 GET으로 호출하고, CRON_SECRET을 Vercel이 자동으로 Authorization
// 헤더에 실어 보낸다. POST는 관리자 화면의 "지금 갱신" 버튼·수동 테스트용으로 남겨둔다.
// 관리자가 /admin에서 저장해 둔 가장 최근 성적(lib/current-records.ts)을 그대로 재계산한다.

import { NextResponse } from "next/server";
import { getCurrentRecords } from "@/lib/current-records";
import { saveDailyRankings } from "@/lib/save-daily-rankings";

async function runDailyUpdate(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const records = await getCurrentRecords();
  if (!records) {
    return NextResponse.json(
      { error: "관리자 화면에서 먼저 팀 기록을 입력해주세요." },
      { status: 409 }
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const result = await saveDailyRankings(records, today);

  return NextResponse.json(result, { status: result.status === "fail" ? 500 : 200 });
}

export async function GET(request: Request) {
  return runDailyUpdate(request);
}

export async function POST(request: Request) {
  return runDailyUpdate(request);
}
