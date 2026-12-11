# ADR-0009: worktree-audit.sh를 fork해 하네스별 대화 기록을 읽는다

- 상태: Proposed
- 날짜: 2026-12-11
- 마일스톤: M5

오래 가거나 위험한 계약에만 쓴다. 테스트 파일마다 쓰지 않는다. 승인된 ADR은 덮어쓰지 않는다. 바뀌면 새 ADR을 쓰고 이 ADR의 상태를 `Superseded`로 바꾼다.

## 맥락

[ADR-0002](0002-m0-decisions.md) D6은 upstream skill 스크립트를 fork하지 않는다고 정했다. 재검토 조건은 "스크립트 동작이 orcstack 사용자에게 실제 문제를 일으킬 때"다.

Worktree cleanup playbook의 `skills/orc-mode/scripts/worktree-audit.sh`가 그 경우다. 스크립트는 worktree를 마지막으로 건드린 대화를 `~/.cursor/projects/<slug>/agent-transcripts`에서만 찾는다. orcstack이 지원하는 Claude Code, Codex, oh-my-pi, opencode(SSOT §3)에는 이 디렉터리가 없다. 그래서 `LAST_CHAT`은 늘 `-`이고, 에이전트가 아직 쓰는 worktree라도 브랜치가 머지됐거나 PR이 닫혔으면 `verify-recent-chat` 대신 `safe`로 분류된다. playbook은 `safe`를 지워도 되는 후보로 사용자에게 보여 준다. 실패 비용은 진행 중인 작업 디렉터리의 삭제다.

하네스별 대화 기록 위치는 이 Mac에서 실측했다.

| 하네스 | 위치 | 프로젝트 구분 |
|---|---|---|
| Claude Code | `~/.claude/projects/<경로의 영숫자 외 문자를 ->/**/*.jsonl` | 세션을 시작한 경로 |
| oh-my-pi | `~/.omp/agent/sessions/<인코딩한 경로>/**/*.jsonl` | `$HOME` 아래는 `-<상대 경로>`, 임시 디렉터리 아래는 `-tmp-<상대 경로>`, 그 밖은 `--<절대 경로>--`. `/`·`\`·`:`는 `-` |
| Codex | `~/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl` | 없음. 날짜별 전역 |
| opencode | `~/.local/share/opencode/opencode.db` (SQLite) | 텍스트가 아니다 |

## 결정

`worktree-audit.sh` 하나만 fork한다. 검색 대상을 디렉터리 하나에서 목록으로 바꾸고, 같은 `rg` 패턴으로 목록 전체를 찾는다. 목록은 upstream의 Cursor 경로, 메인 저장소와 각 worktree 경로의 Claude Code·oh-my-pi 디렉터리(접두 glob), 최근 판정 기간(4일) 안에 바뀐 Codex rollout 파일이다. bucket 규칙과 출력 형식은 upstream 그대로 둔다. fork는 `sync/forks.json`에 이유와 함께 등록한다(SSOT §6 C4).

D6은 다른 모든 upstream 스크립트에 그대로 유효하다. 이 ADR은 D6을 대체하지 않고 한 파일에 대한 예외를 기록한다.

## 버린 대안

- **upstream에 고치기를 기다린다.** upstream은 Cursor 전용이라 다른 하네스의 경로를 넣을 이유가 없다. 기다리는 동안 `safe` 오분류가 계속된다.
- **playbook 문구로 경고만 한다.** 사람이 매번 대화 기록을 직접 확인해야 하고, 스크립트가 낸 `safe`를 그대로 믿는 실수를 막지 못한다.
- **node로 다시 쓴다.** SSOT §5와 D5가 금지하고, upstream merge가 불가능해진다.
- **Codex 기록 전체를 검색한다.** 실측 11 GB다. 판정 기간 밖의 파일은 `recent`를 바꾸지 못하므로 파일 수정 시각으로 거른다. 날짜 디렉터리의 수정 시각으로 거르면 며칠째 이어지는 세션을 놓친다.
- **opencode SQLite를 읽는다.** `sqlite3` 의존과 스키마 추적이 생긴다. 남은 위험으로 둔다.

## 결과

- `tests/worktree-audit.test.mjs`가 Claude Code, oh-my-pi, Codex 기록이 worktree 경로를 언급하면 bucket이 `verify-recent-chat`이 되는지 검사한다. 스크립트가 `rg`를 쓰므로 tier1 workflow가 ripgrep을 설치한다.
- upstream이 이 스크립트를 바꾸면 주간 sync가 3-way merge를 시도하고, 충돌하면 사람이 푼다. diff를 작게 유지해 충돌 면적을 줄인다.
- opencode 대화는 여전히 보이지 않는다. opencode만 쓰는 사용자에게는 `safe`가 활성 worktree를 포함할 수 있다.
- `LAST_CHAT`의 Codex 날짜는 판정 기간 안에서만 채워진다. 그보다 오래된 Codex 대화는 `-`로 보인다.

## 재검토 조건

- upstream이 Cursor 외 하네스의 기록 위치를 스스로 지원하면 fork를 풀고 upstream을 따른다.
- 하네스가 기록 위치나 디렉터리 이름 규칙을 바꿔 `tests/worktree-audit.test.mjs`의 전제가 실제 위치와 달라지면 다시 실측한다.
- 두 번째 upstream 스크립트에 같은 종류의 fork가 필요해지면 D6 자체를 새 ADR로 대체할지 본다.
