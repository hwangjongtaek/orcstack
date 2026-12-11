# Brief: Tier 2 라우팅 반복 실행

- SSOT: §4 F1
- 작업 항목: M5-13
- 날짜: 2026-12-11

## 무엇을, 왜

F1의 성공 신호는 "작업 유형에 맞는 playbook이 선택된다"이고, 이것은 한 번의 실행이 아니라 통과율이다. 지금 Tier 2 주간 model-e2e(philosophy §4 Tier 2)는 `routing.mjs`를 경우마다 한 번만 돌려서, 가끔 실패하는 경우와 늘 실패하는 경우가 요약에서 똑같이 `FAIL`로 보인다(M5-3 남은 위험, M5-5의 기능 0/3·리팩터링 CI 1회 실패). pstack 0.15.51에서 들어온 Eval playbook 4단계(`src/skills/orc-mode/playbooks/eval.md`)는 변동이 판정을 뒤집을 수 있으면 셀마다 `k >= 2`번 돌리고 spread나 `pass^k`를 보고하라고 한다. 이를 따른다.

- CI model-e2e가 `routing.mjs --repeat 2`로 돈다. 판정은 `pass^2`다. 한 경우라도 두 번 모두 통과하지 못하면 job이 실패한다(`routing.mjs`의 기존 종료 코드).
- job 요약 줄에 `routing.mjs`가 출력하는 경우별 `rate`를 붙인다. 예: `` `tests/e2e/routing.mjs --repeat 2`: FAIL (bug 1/2, feature 2/2, refactor 2/2, question 2/2, off 2/2) ``. `rate`가 없는 스크립트는 지금처럼 pass/FAIL만 보인다.
- `npm run e2e:model`도 같은 `--repeat 2`를 쓴다. 이 스크립트의 계약은 "CI와 같은 model e2e를 로컬에서"이고(`tests/tier2-workflow.test.mjs`), 로컬이 CI보다 느슨하면 로컬 통과 뒤 주간 실행이 실패한다. 한 번만 보고 싶으면 `node tests/e2e/routing.mjs`를 직접 부른다.
- `gate.mjs`와 `extensions.mjs`는 한 번만 돈다. 둘 다 `--repeat`이 없고, 지금까지 흔들린 기록이 없다. 흔들림이 보이면 그때 같은 방식으로 반복을 더한다.

## Acceptance

| # | 기대 결과 | 금지 결과 | 증거 |
|---|---|---|---|
| A1 | tier2 model-e2e가 `routing.mjs`를 `--repeat 2`로 돌리고, `npm run e2e:model`도 같다 | 경우마다 한 번으로 판정, 로컬과 CI의 반복 횟수가 다름 | 🔒 contract `tests/tier2-workflow.test.mjs` (현재 워크플로에서 실패를 먼저 보임) |
| A2 | 요약 줄에 경우별 통과율이 보인다. `rate`가 없거나 JSON이 깨져도 요약 줄은 그대로 남는다 | 흔들리는 경우가 `FAIL` 하나로만 보임 | 📎 워크플로의 `e2e()` 셸을 가짜 routing JSON(통과율 `1/2` 포함)과 `rate` 없는 JSON, 빈 출력으로 로컬 실행. actionlint·shellcheck 통과 |
| A3 | `npm run check`가 green이다 | | 📎 로컬 실행 |

## 범위 밖

- `gate.mjs`·`extensions.mjs`의 반복 실행과 `--repeat` 옵션 추가.
- 통과율 기준(예: 2번 중 1번이면 경고만)을 두는 판정 완화. 지금은 `pass^2`로 엄격하게 본다.
- Eval playbook의 나머지 단계(blind judge, control arm). 주간 스모크는 고정 프롬프트의 회귀 감시이지 변형 비교 실험이 아니다.

## 남은 위험

- **비용이 늘어난다.** 주간 1회가 sonnet 세션 8개에서 13개가 된다(라우팅 5 → 10). 세션 비용이 비슷하다고 보면 API 환산 약 $1에서 약 $1.6이다(추정, M5-3 기록 기준). 구독 토큰의 사용량 한도를 그만큼 더 쓴다. 한도에 걸리면 반복 횟수가 아니라 실행 빈도나 경우 수를 먼저 줄인다.
- **job이 더 자주 빨개질 수 있다.** 한 번에 통과하던 흔들리는 경우가 이제 `1/2`로 실패한다. 이는 의도한 것이다. 요약의 `1/2`와 `0/2`로 가끔 실패와 늘 실패를 나눠 본다. M5-3의 규칙(반복되면 프롬프트 결함, 한 번이면 기록)은 그대로다.
- **2번은 표본이 작다.** `1/2`와 `2/2`의 차이는 잡음 안에 있을 수 있다. 판정을 바꾸는 결정(프롬프트 수정 등)은 M5-5처럼 해당 경우를 `--repeat`로 더 돌려 확인한다.
- 요약 형식은 영구 guard가 없다. 사람이 읽는 출력이라 깨져도 job 판정에는 영향이 없고, 다음 주간 실행 요약에서 바로 보인다.
