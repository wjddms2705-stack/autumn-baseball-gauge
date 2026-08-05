"use client";
// 개발 단위 23번 — 내 팀을 고르면 브라우저(localStorage)에 저장하고,
// 배경을 그 팀 색으로 바꾼다. 서버로는 아무것도 보내지 않는다 (PRD: 개인정보 미수집).

import { useEffect, useState } from "react";
import { TEAMS } from "@/lib/teams";

const STORAGE_KEY = "myTeamId";

export default function MyTeamPicker() {
  const [teamId, setTeamId] = useState("");

  // 재방문 시 저장된 내 팀을 그대로 불러온다.
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setTeamId(saved);
  }, []);

  // 선택된 팀이 바뀔 때마다 배경색을 그 팀 색으로 바꾼다.
  useEffect(() => {
    const team = TEAMS.find((t) => t.id === teamId);
    document.body.style.backgroundColor = team ? team.color : "";
  }, [teamId]);

  function handleChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;
    setTeamId(value);
    if (value) {
      localStorage.setItem(STORAGE_KEY, value);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  return (
    <label className="my-team-picker">
      내 팀
      <select value={teamId} onChange={handleChange}>
        <option value="">선택 안 함</option>
        {TEAMS.map((team) => (
          <option key={team.id} value={team.id}>
            {team.name}
          </option>
        ))}
      </select>
    </label>
  );
}
