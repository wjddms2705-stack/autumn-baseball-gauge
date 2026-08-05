import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "가을야구 게이지",
  description: "KBO 10개 구단의 포스트시즌 진출 확률을 하루 한 번 갱신해 보여주는 서비스",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
