// 개발 단위 4·6·7·18번 — 순위표 뼈대: 5개 열만 표시하고, 확률은 정수 %·<1%·>99%·확정
// 표시 규칙(lib/format.ts)에 맞춰 보여주며, 확률 내림차순 정렬 + 5·6등 구분선을 넣는다.
// 주의: 여기서 "순위" 칸은 KBO 공식 순위이므로, 확률 정렬과 다른 순서로 보일 수 있다.
// 데이터를 어디서 가져오는지는 이 컴포넌트가 몰라도 되도록, 부모(app/page.tsx)에서 받는다.
// 각 행을 누르면 팀 상세 화면(/team/[teamId])으로 이동한다 (18번).

import Link from "next/link";
import { getTeam } from "@/lib/teams";
import type { RankingRow } from "@/lib/build-rankings";
import { formatProbability } from "@/lib/format";
import { getSortedRankings } from "@/lib/ranking";

export default function RankingTable({ rankings }: { rankings: RankingRow[] }) {
  const sortedRankings = getSortedRankings(rankings);

  return (
    <table>
      <thead>
        <tr>
          <th>순위</th>
          <th>팀명</th>
          <th>승-패-무</th>
          <th>잔여경기</th>
          <th>확률</th>
        </tr>
      </thead>
      <tbody>
        {sortedRankings.map((ranking, index) => {
          const team = getTeam(ranking.teamId);
          const probabilityText = formatProbability(ranking);
          // 확률 5등과 6등 사이(index 4와 5 사이)에만 굵은 구분선을 넣는다.
          const isAfterFifthPlace = index === 5;
          const href = `/team/${ranking.teamId}`;

          return (
            <tr
              key={ranking.teamId}
              className={isAfterFifthPlace ? "playoff-line" : undefined}
            >
              <td>
                <Link href={href} className="row-link">
                  {ranking.kboRank}
                </Link>
              </td>
              <td>
                <Link href={href} className="row-link">
                  {team?.name}
                </Link>
              </td>
              <td>
                <Link href={href} className="row-link">
                  {ranking.wins}-{ranking.losses}-{ranking.draws}
                </Link>
              </td>
              <td>
                <Link href={href} className="row-link">
                  {ranking.remaining}
                </Link>
              </td>
              <td>
                <Link href={href} className="row-link">
                  {probabilityText}
                </Link>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
