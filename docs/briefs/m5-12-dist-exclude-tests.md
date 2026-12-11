# Brief: 배포본에서 upstream 테스트 파일 제외

- SSOT: §3, §5, §6 C3 C6
- 작업 항목: M5-12
- 날짜: 2026-12-11

## 무엇을, 왜

`dist/`의 네 하네스 배포본이 upstream skill 테스트를 그대로 싣는다. `statechart/scripts/test/**`(코퍼스 포함)와 `orc-mode/scripts/watch-pr/*.test.ts`가 하네스마다 약 3 MB다. orcstack CI는 이 테스트를 돌리지 않고 사용자도 쓰지 않는다. 하네스 표의 `package`에 `exclude` glob 목록을 더해 빌드가 이 경로를 건너뛰게 한다. 배포본은 여전히 `src/` × `harness/`의 빌드 결과다(C6).

`src/`는 바꾸지 않는다. 파생은 upstream 그대로 결정적이고(C3), upstream 스크립트와 테스트는 fork하지 않는다(§5). 제외 목록은 네 하네스(§3)에 같게 둔다.

## Acceptance

| # | 기대 결과 | 금지 결과 | 증거 |
|---|---|---|---|
| A1 | 네 하네스 모두 `skills/*/scripts/test/**`, `skills/**/*.test.*`, `skills/**/*.test-helper.*`를 빌드 결과에서 뺀다. `exclude`는 문자열 배열로 선언된다 | 한 하네스라도 테스트 파일을 실음, 타입이 틀린 `exclude`가 조용히 무시됨 | 🔒 unit `tests/build.test.mjs` "every harness leaves upstream test files out of dist", `tests/harness-capabilities.test.mjs` 패키지 선언 검사 |
| A2 | `src/`는 테스트 파일을 그대로 가진다 | 빌드나 sync가 `src/`의 테스트를 지움 | 🔒 sync가 upstream 파일이 빠진 `src/`를 실패시킨다(`tests/sync.test.mjs` "an upstream file missing from src fails") / 📎 `git diff --stat origin/main -- src/`가 비어 있음 |
| A3 | 런타임에 읽는 파일은 제외되지 않는다. `watch-pr` 진입점과 `statechart` 스크립트가 `test/`나 `*.test.*`를 import하지 않는다 | skill이 설치본에서 없는 파일을 찾음 | 📎 import·경로 grep 결과를 PR에 기록 |
| A4 | `dist/`를 `node tools/build.mjs`로 다시 만들고 `npm run check`가 green이다 | `dist/` 손편집 | 🔒 tier0·tier1(`build --check`) |
| A5 | 하네스별 배포본 크기가 줄어든다 | 크기 변화 없음 | 📎 `du -sh dist/*` 전후 |

## 범위 밖

- `src/`에서 테스트를 지우거나 `sync/upstream.json`의 `exclude`로 파생 단계에서 빼는 방법. 파생 결과가 upstream과 달라지고 sync diff를 읽기 어려워진다.
- `package.json`의 `test` 스크립트와 `devDependencies`. 수백 바이트이고 upstream 파일 그대로 둔다.
- `watch-pr/types.compile.ts`. `tsc` 타입 검사 대상이며 `include: ["*.ts"]`에 묶여 있어 그대로 둔다.

## 남은 위험

upstream이 새 테스트 위치(예: `skills/*/tests/`)를 쓰면 이 glob이 잡지 못하고 배포본이 다시 커진다. A1 guard는 알려진 위치만 고정한다. 다음 sync에서 `du -sh dist/*`가 크게 늘면 glob을 더한다.
