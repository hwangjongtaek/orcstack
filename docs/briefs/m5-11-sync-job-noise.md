# Brief: sync job의 중복 PR과 dist 노이즈 제거

- SSOT: §4 F2, §6 C3 C6
- 작업 항목: M5-11
- 날짜: 2026-12-11

## 무엇을, 왜

주간 sync job(M5-1)에 두 문제가 있다. 첫째, `to`가 `cursor/plugins` 모노레포 전체의 `main`이라서 다른 플러그인만 바뀌어도 `to`와 브랜치 이름 `sync/pstack-<sha7>`이 바뀌고, 같은 pstack 내용으로 PR이 또 열린다. 둘째, 충돌이 나면 `dist/`를 빌드하지 않아 `npm run check`가 `dist: ... differs from a fresh build` 수백 줄(PR #4에서 393건)을 내고, 진짜 문제인 충돌 한 건이 그 밑에 묻힌다(F2, C3).

- **`to`는 pstack을 건드린 마지막 커밋이다.** `--to`가 없으면 `git log -1 <ref> -- <subdir>`로 `to`를 정한다. pstack이 그대로면 `to`도 브랜치 이름도 그대로라서, 이미 있는 브랜치를 건너뛰는 워크플로 단계가 중복 PR을 막는다. `--to`를 주면 그대로 쓴다.
- **충돌이어도 `dist/`를 빌드한다.** `dist/`는 언제나 `src/`의 빌드 결과와 같아야 한다(C6). 충돌 상태의 빌드가 실패하면 멈추지 않고 PR 본문에 `dist/`를 다시 빌드하지 못했다고 적는다. 충돌 없는 sync에서 빌드가 실패하면 지금처럼 exit 2다.
- **tier0 validate가 `src/`의 충돌 마커를 잡는다.** 지금은 `sync.mjs --resolved`만 마커를 본다. `dist/`를 빌드하면 check가 green으로 보일 수도 있으므로, `src/` 파일에 `<<<<<<< orcstack` 또는 `>>>>>>> upstream`만 있는 줄이 있으면 validate가 `conflict` 문제로 실패한다. 마커 정규식은 `sync.mjs`와 한 곳에서 나눠 쓴다.

## Acceptance

| # | 기대 결과 | 금지 결과 | 증거 |
|---|---|---|---|
| A1 | `--to`가 없으면 `to`와 브랜치 이름은 pstack을 건드린 마지막 커밋을 가리킨다. 그 뒤에 다른 플러그인만 바꾼 커밋이 있어도 같다 | 다른 플러그인 커밋마다 새 브랜치와 새 PR | 🔒 e2e `tests/sync-pr.test.mjs` |
| A2 | 충돌 sync도 `dist/`를 다시 빌드해 `build.mjs --check`가 통과하고, 본문에 충돌 목록이 있다. 충돌 상태의 빌드가 실패하면 exit 0으로 PR을 열고 본문에 `dist/`를 다시 빌드하지 못했다고 적는다 | 충돌 PR의 check가 `dist` 노이즈 수백 줄로 덮임 | 🔒 e2e `tests/sync-pr.test.mjs` |
| A3 | `src/`에 충돌 마커 줄이 있으면 validate가 `conflict: src/<path>:<line>`으로 실패한다 | 마커가 남은 sync PR의 check가 green | 🔒 e2e `tests/validate.test.mjs` |
| A4 | `npm run check`가 통과한다 | tier0·tier1 실패 | 📎 로컬 `npm run check` |

## 범위 밖

- `dist/`에서 테스트 파일 빼기(M5-12).
- tier2 반복 실행(M5-13).
- `ORCSTACK_SYNC_TOKEN` 발급과 등록.

## 남은 위험

- 워크플로 YAML은 GitHub에서만 실행된다. `to` 계산과 빌드는 `sync-pr.mjs`에 있어 e2e가 고정하고, YAML은 바뀌지 않는다.
- pin이 pstack을 건드리지 않은 커밋이면 첫 실행에서 `to`가 pin과 다르다. sync가 파생 결과 변화 없음을 보고 `action: none`으로 끝나므로 PR은 열리지 않는다.
