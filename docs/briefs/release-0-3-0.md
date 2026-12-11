# Brief: orcstack 0.3.0 릴리스

- SSOT: §4 F2, §6 C2 C3 C6
- 작업 항목: release 0.3.0
- 날짜: 2026-12-11

## 무엇을, 왜

orcstack `0.3.0`은 upstream pstack `0.15.51`(`aa9d1df`)까지의 갱신과 M5-11~M5-13의 sync·배포·Tier 2 개선을 사용자에게 배포한다. 새 skill(`/reframe`, `/no-prose`)과 `/statechart` Lean 4 지원이 더해지고 `check-plan.mjs`와 계획 골격이 빠졌으므로 SemVer에 따라 minor를 올린다. 릴리스 PR에서 버전, CHANGELOG, README 상태 줄, 매니페스트를 함께 올리고, `main`에 병합되면 자동화가 태그와 GitHub Release를 만든다.

## Acceptance

| # | 기대 결과 | 금지 결과 | 증거 |
|---|---|---|---|
| A1 | `VERSION`, `package.json`, 하네스 매니페스트가 모두 `0.3.0`이고 CHANGELOG 절이 pstack `0.15.51`(`aa9d1df`)를 기록한다 | 일부 파일만 버전이 올라가거나 upstream 근거가 빠짐 | 🔒 `tests/release.test.mjs`, `tests/validate.test.mjs` |
| A2 | README 상태 줄이 `0.3.0`, pstack `0.15.51`, 이 brief를 가리킨다 | 낡은 버전 안내 | 🔒 `tests/readme.test.mjs`의 링크 검사 / 📎 diff |
| A3 | 릴리스 후보가 Tier 0과 전체 테스트를 통과한다 | 실패한 guard나 낡은 `dist/`를 포함한 릴리스 | 🔒 `npm run check` |
| A4 | 필수 CI가 green인 상태에서 `main`에 squash merge된다 | red CI 병합 | 📎 GitHub 필수 check |
| A5 | 병합 뒤 `v0.3.0` 태그와 GitHub Release가 CHANGELOG 본문으로 생성된다 | 태그만 있거나 Release 본문이 다른 버전을 가리킴 | 📎 `gh release view v0.3.0` |

## 범위 밖

- 사용자 설치본 갱신과 다른 프로젝트의 `adopt guard` 재실행.
- `dist/` 스크립트 `package.json`에 남은 `@cursor-skill/*` 패키지 이름(C1 검사가 Markdown만 본다). 별도 brief로 다룬다.

## 남은 위험

태그와 GitHub Release는 `main` 병합 뒤 GitHub Actions가 만든다. 병합 뒤 실제 태그와 Release를 직접 조회한다.
