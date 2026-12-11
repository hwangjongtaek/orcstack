# Brief: orcstack 0.3.1 릴리스

- SSOT: §3, §4 F7, §5, §6 C2 C4 C6
- 작업 항목: release 0.3.1
- 날짜: 2026-12-11

## 무엇을, 왜

orcstack `0.3.1`은 0.3.0 뒤에 들어온 두 수정을 사용자에게 배포한다. Worktree cleanup 감사 스크립트가 orcstack 하네스의 대화 기록을 찾지 못해 사용 중인 worktree를 `safe`로 분류하던 문제(#11, ADR-0009)와, `setup-orcstack`이 읽는 곳 없는 모델 역할을 묻던 문제(#10)다. 새 기능이나 호환성을 깨는 변경이 없으므로 patch를 올린다. upstream 기준은 0.3.0과 같은 pstack `0.15.51`(`aa9d1df`)이다.

## Acceptance

| # | 기대 결과 | 금지 결과 | 증거 |
|---|---|---|---|
| A1 | `VERSION`, `package.json`, 하네스 매니페스트가 모두 `0.3.1`이고 CHANGELOG 절이 pstack `0.15.51`(`aa9d1df`)를 기록한다 | 일부 파일만 버전이 올라가거나 upstream 근거가 빠짐 | 🔒 `tests/release.test.mjs`, `tests/validate.test.mjs` |
| A2 | README 상태 줄이 `0.3.1`과 이 brief를 가리킨다 | 낡은 버전 안내 | 🔒 `tests/readme.test.mjs`의 링크 검사 / 📎 diff |
| A3 | 릴리스 후보가 Tier 0과 전체 테스트를 통과한다 | 실패한 guard나 낡은 `dist/`를 포함한 릴리스 | 🔒 `npm run check` |
| A4 | 필수 CI가 green인 상태에서 `main`에 squash merge된다 | red CI 병합 | 📎 GitHub 필수 check |
| A5 | 병합 뒤 `v0.3.1` 태그와 GitHub Release가 CHANGELOG 본문으로 생성된다 | 태그만 있거나 Release 본문이 다른 버전을 가리킴 | 📎 `gh release view v0.3.1` |

## 범위 밖

- 사용자 설치본 갱신과 다른 프로젝트의 `adopt guard` 재실행.
- sync의 stale-fork 검사 보강, `sync/downstream.json` 기준 갱신.

## 남은 위험

태그와 GitHub Release는 `main` 병합 뒤 GitHub Actions가 만든다. 병합 뒤 실제 태그와 Release를 직접 조회한다.
