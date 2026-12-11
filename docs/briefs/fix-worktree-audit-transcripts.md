# Brief: worktree-audit.sh가 네 하네스의 대화 기록을 읽는다

- SSOT: §3, §5, §6 C4 C6
- 작업 항목: Worktree cleanup playbook에서 발견한 결함
- 날짜: 2026-12-11
- 관련: [ADR-0009](../adr/0009-fork-worktree-audit-transcripts.md)

## 무엇을, 왜

`skills/orc-mode/scripts/worktree-audit.sh`는 worktree를 건드린 최근 대화를 Cursor 기록에서만 찾는다. Claude Code, Codex, oh-my-pi에서는 `LAST_CHAT`이 늘 비어, 에이전트가 쓰는 worktree도 머지된 브랜치나 닫힌 PR이면 `safe`로 분류된다. 검색 대상을 하네스별 기록 위치 목록으로 바꾸고, bucket 규칙은 그대로 둔다. upstream 스크립트 fork 금지(§5)의 예외로 ADR-0009에 기록하고 `sync/forks.json`에 등록한다(C4).

## Acceptance

| # | 기대 결과 | 금지 결과 | 증거 |
|---|---|---|---|
| A1 | 머지된 브랜치의 깨끗한 worktree라도 4일 안의 Claude Code 기록(`~/.claude/projects/<메인 저장소 slug>*`, 또는 worktree 자체 경로의 slug)이 그 경로를 언급하면 bucket이 `verify-recent-chat`이고 `LAST_CHAT`에 날짜가 찍힌다 | `safe` | 🔒 unit `tests/worktree-audit.test.mjs`. 수정 전 스크립트에서 실패를 먼저 보였다 |
| A2 | 같은 조건에서 oh-my-pi 기록(`~/.omp/agent/sessions/<인코딩한 경로>*`)과 Codex rollout(`~/.codex/sessions/YYYY/MM/DD/`)도 `verify-recent-chat`을 만든다. 판정 기간보다 오래된 Codex rollout은 `recent`를 만들지 않는다 | `safe`, 또는 오래된 rollout이 `verify-recent-chat`을 만듦 | 🔒 unit `tests/worktree-audit.test.mjs` |
| A3 | fork가 `sync/forks.json`에 이유, `since` = 현재 pin `aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb`, SSOT 절과 함께 등록된다 | 등록 없는 분기 | 🔒 tier0 `validate`(fork 항목 형식), 주간 sync의 미등록 fork 검사(`tools/lib/sync.mjs` `unregisteredForks`) |
| A4 | `dist/`를 `node tools/build.mjs`로 다시 만들고 `npm run check`가 green이다. tier1 runner에 `rg`가 있어 A1·A2 테스트가 CI에서 실제로 돈다 | `dist/` 손편집, CI에서 테스트가 건너뛰어짐 | 🔒 tier0 `dist` 신선도, tier1 workflow의 ripgrep 설치와 `CI`에서 `rg`가 없으면 실패하는 테스트 |
| A5 | 실제 orcstack 저장소에서 스크립트를 읽기 전용으로 돌리면 최근 대화가 있는 worktree의 `LAST_CHAT`이 채워진다 | 모든 행이 `-` | 📎 실행 출력을 PR에 기록 |

## 범위 밖

- opencode. 대화가 SQLite(`~/.local/share/opencode/opencode.db`)에 있어 텍스트 검색으로 읽을 수 없다.
- bucket 규칙, 출력 형식, PR 조회 등 대화 검색 밖의 스크립트 동작.
- 다른 upstream 스크립트. ADR-0002 D6이 그대로 적용된다.

## 남은 위험

- opencode만 쓰는 사용자에게는 활성 worktree가 여전히 `safe`로 보일 수 있다. playbook의 사람 확인 단계(삭제는 사람이 승인)가 마지막 방어선이다.
- 디렉터리 이름 규칙은 2026-12-11 이 Mac의 Claude Code 2.1.345와 oh-my-pi 바이너리에서 실측했다. 하네스가 규칙을 바꾸면 테스트는 통과한 채 실제 위치를 놓친다. 재검토 조건은 ADR-0009에 있다.
- Claude Code가 아주 긴 경로를 잘라 해시를 붙이는 경우(추정)는 접두 glob이 맞지 않을 수 있다.
