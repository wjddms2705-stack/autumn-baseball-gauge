// 개발 단위 12번 — /admin 출입 코드 확인용 Route Handler.
// 서버 액션의 cookies().set()이 이 개발 환경에서 응답에 반영되지 않는 문제가 있어,
// 더 표준적인 Route Handler + NextResponse.cookies.set() 방식으로 만들었다.

import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const formData = await request.formData();
  const code = formData.get("code");

  const url = new URL(request.url);
  const redirectUrl = new URL("/admin", url.origin);

  if (typeof code !== "string" || code.length === 0 || code !== process.env.ADMIN_TOKEN) {
    redirectUrl.searchParams.set("error", "1");
    return NextResponse.redirect(redirectUrl, { status: 303 });
  }

  const response = NextResponse.redirect(redirectUrl, { status: 303 });
  response.cookies.set("admin_token", code, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return response;
}
