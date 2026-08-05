// 개발 단위 2번 — KBO 10개 구단의 이름·약칭·팀 색을 한 곳에 정리한 파일.
// DESIGN.md 3절: 팀 정보는 자주 바뀌지 않으므로 DB가 아니라 이 파일로 관리한다.
//
// 색상 값은 공개된 팀 컬러를 참고한 대략적인 값이라, 개발 단위 23번(내 팀 색으로
// 배경 바꾸기)을 실제로 만들 때 공식 브랜드 가이드와 다시 한번 비교해 다듬어도 좋다.

export type Team = {
  /** 팀을 구분하는 고유 키 (영문 소문자) */
  id: string;
  /** 정식 명칭 */
  name: string;
  /** 순위표 등 화면에 표시할 약칭 */
  shortName: string;
  /** 팀 대표 색 (hex) */
  color: string;
};

export const TEAMS: Team[] = [
  { id: "lg", name: "LG 트윈스", shortName: "LG", color: "#C30452" },
  { id: "doosan", name: "두산 베어스", shortName: "두산", color: "#131230" },
  { id: "kia", name: "KIA 타이거즈", shortName: "KIA", color: "#EA0029" },
  { id: "samsung", name: "삼성 라이온즈", shortName: "삼성", color: "#074CA1" },
  { id: "lotte", name: "롯데 자이언츠", shortName: "롯데", color: "#041E42" },
  { id: "ssg", name: "SSG 랜더스", shortName: "SSG", color: "#CE0E2D" },
  { id: "kiwoom", name: "키움 히어로즈", shortName: "키움", color: "#570514" },
  { id: "hanwha", name: "한화 이글스", shortName: "한화", color: "#FF6600" },
  { id: "nc", name: "NC 다이노스", shortName: "NC", color: "#315288" },
  { id: "kt", name: "KT 위즈", shortName: "KT", color: "#000000" },
];

export function getTeam(teamId: string): Team | undefined {
  return TEAMS.find((team) => team.id === teamId);
}
