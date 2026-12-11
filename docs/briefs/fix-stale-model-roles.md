# Brief: setup-orcstack에서 읽는 곳 없는 모델 역할 제거

- SSOT: §4 F7, §6 C4 C8
- 날짜: 2026-12-11

## 무엇을, 왜

pstack 0.15.46 sync로 reflect의 리뷰어·synthesizer 위임과 architect runner가 사라졌다. 그런데 `setup-orcstack`은 아직 `reflect tooling`, `reflect judgment, divergent, synthesizer`, `architect runners` 역할을 묻고 시트에 쓴다. 이 줄을 읽는 skill은 없어서, 사용자는 효과 없는 모델을 고르게 된다(F7). upstream `setup-pstack` 시트(aa9d1df)에도 이 역할들이 없다.

시트 템플릿과 설명에서 세 역할을 빼고, `orc-mode`의 추론 수준 문장에서 `reflect tooling`을 지운다. upstream이 지운 `reflect/references/synthesizer.md`는 참조하는 곳이 없으니 지우고 `sync/forks.json` 항목도 뺀다(C4). `hardest tasks`는 `orc-mode`가 읽으므로 남긴다. `# defaults: 2`는 그대로 둔다. 읽지 않는 줄을 빼도 활성 기본값은 바뀌지 않고, 올리면 모든 사용자가 쓸모없이 setup을 다시 돌려야 한다.

## Acceptance

| # | 기대 결과 | 금지 결과 | 증거 |
|---|---|---|---|
| A1 | 모든 하네스의 렌더링된 `setup-orcstack`에 `reflect tooling`, `reflect judgment`, `architect runners` 역할이 없다 | 읽는 곳 없는 역할을 다시 묻거나 시트에 씀 | 🔒 unit `tests/build.test.mjs` "setup skill renders a harness-local model sheet without foreign defaults"(먼저 red) |
| A2 | `src/skills/reflect/references/synthesizer.md`와 그 `forks.json` 항목이 없고 sync 설정이 일관된다 | 파일이나 fork 항목 하나만 남음, sync가 파일을 되살림 | 🔒 tier0 `validate`(sync 설정·링크 검사) / 📎 고정 upstream 커밋에 파일이 없음을 확인하고 `tools/sync.mjs --resolved`를 임시 복사본에 돌린 결과 |
| A3 | `orc-mode`의 "Match the model to the job" 문장이 `reflect tooling`을 말하지 않는다 | 없는 역할을 기준으로 추론 수준을 낮춤 | 📎 diff |
| A4 | `dist/`를 `node tools/build.mjs`로 다시 만들고 `npm run check`가 green이다 | `dist/` 손편집 | 🔒 tier0·tier1(`build --check`) |

## 범위 밖

- `# defaults: 2` 변경과 기존 시트 이전 안내.
- `sync/downstream.json`. dstack 반영 기준선이며, 0.15.46에서 지워진 다른 파일 항목도 아직 남아 있다. dstack 내보내기 때 함께 정리한다.

## 남은 위험

사용자가 이미 만든 모델 시트에는 세 역할 줄이 남는다. 읽는 skill이 없으므로 무시되고 해가 없다. 다음에 `/setup-orcstack`을 다시 돌리면 덮어쓴 시트에서 사라진다.
