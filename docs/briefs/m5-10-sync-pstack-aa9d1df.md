# Brief: upstream pstack aa9d1df(0.15.51) 동기화

- SSOT: §4 F2, §6 C3 C4 C6
- 작업 항목: M5-10
- 날짜: 2026-12-11

## 무엇을, 왜

pin `7a58391`(0.15.46) 이후 upstream pstack 커밋 5개를 받는다. 새 skill `/reframe`과 `/no-prose`, Eval playbook의 사전 등록·대조군·반복 시행 규칙, `/statechart`의 Lean 4 증명 차트가 들어온다. 주간 sync가 연 draft PR #3(`4d5593e`), #4(`dc596cc`)는 같은 `orc-help` 충돌에 막혀 쌓였으므로, pstack을 마지막으로 바꾼 커밋 `aa9d1df`로 한 번에 옮기고 두 PR을 닫는다.

- `orc-help`는 fork 의도를 지킨다. `/reframe`, `/no-prose` 행과 `/correct`·`/no-prose` 구분 줄은 받고, orcstack이 제외한 `make-bot-ui`, `ketchup` 언급은 받지 않는다.
- `/reframe`, `/no-prose`는 fork 없이 그대로 받는다. `/no-prose`의 Cursor 경로는 기존 capability token 치환으로 바뀐다.
- `/statechart` Lean 4 스크립트와 테스트는 upstream대로 받는다(§5: 스크립트는 fork하지 않는다).

## Acceptance

| # | 기대 결과 | 금지 결과 | 증거 |
|---|---|---|---|
| A1 | `src/`에 충돌 마커가 없다 | 마커가 남은 채 머지 | 🔒 `sync.mjs --resolved`가 마커가 있으면 실패 |
| A2 | `sync.mjs --to aa9d1df --resolved`가 통과하고 pin이 `aa9d1df`, 0.15.51로 옮겨진다 | pin을 손으로 편집 | 🔒 M5-1 A4 e2e가 같은 경로를 고정 |
| A3 | `orc-help`에 `/reframe`, `/no-prose`가 있고 제외한 skill(`make-bot-ui`, `ketchup`)이 없다 | 제외한 skill로 라우팅 | 🔒 tier0 validate의 skill 링크 검사 / 📎 PR 본문의 hunk별 판단 |
| A4 | `dist/`가 `node tools/build.mjs`로 다시 만들어지고 `npm run check`가 green이다 | `dist/` 손편집, 일부만 통과 | 🔒 tier0·tier1 |
| A5 | NOTICE.md의 기준 버전이 0.15.51 / `aa9d1df`다 | 출처 고지와 pin 불일치 | 📎 diff 확인 |
| A6 | #3, #4가 이 PR을 가리키는 코멘트와 함께 닫힌다 | 낡은 sync PR이 열린 채 남음 | 📎 `gh pr view` |

## 범위 밖

- sync job이 upstream main SHA로 브랜치를 만들어 PR이 매주 쌓이는 문제, 충돌 때 dist 불일치가 check 출력을 덮는 문제(`tools/sync-pr.mjs`).
- 배포본에서 upstream 테스트 파일을 빼는 문제(`tools/build.mjs`).
- tier2 routing e2e의 반복 시행.

## 남은 위험

- `/statechart` Lean 4 스크립트는 orcstack CI에서 실행되지 않는다. upstream이 자기 CI로 검증하며, orcstack은 텍스트 치환만 하고 스크립트를 fork하지 않는다.
