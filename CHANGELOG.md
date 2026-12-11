# Changelog

[Keep a Changelog](https://keepachangelog.com/ko/1.1.0/) 형식을 따르고, 버전은 [SemVer](https://semver.org/lang/ko/)를 쓴다. 릴리스마다 기준 upstream을 `upstream: pstack <버전> (<커밋>)`으로 함께 적는다.

## [Unreleased]

## [0.3.1] - 2026-12-11

upstream: pstack 0.15.51 (`aa9d1df`)

### Fixed

- **orc-mode Worktree cleanup:** `worktree-audit.sh`가 Cursor 대화 기록만 찾아, 에이전트가 아직 쓰는 worktree도 브랜치가 머지됐거나 PR이 닫혔으면 `safe`로 분류하던 문제. 이제 Claude Code, oh-my-pi, Codex 대화 기록도 찾아 최근 4일 안에 대화가 있으면 `verify-recent-chat`으로 분류한다. opencode 대화 기록(SQLite)은 아직 찾지 않는다. upstream 스크립트를 fork하지 않는다는 결정의 예외로 이 스크립트 하나만 fork했다(ADR-0009).
- **setup-orcstack:** pstack 0.15.46 이후 어떤 skill도 읽지 않는 `reflect tooling`, `reflect judgment, divergent, synthesizer`, `architect runners` 역할을 묻지 않는다. 다시 실행하면 기존 모델 설정 파일에서 이 줄을 지운다. 쓰이지 않던 `reflect/references/synthesizer.md`도 뺐다.

## [0.3.0] - 2026-12-11

upstream: pstack 0.15.51 (`aa9d1df`)

### Added

- **reframe:** 만들려는 것의 전문 용어와 인접 분야에서 빌린 용어를 출처 확인과 함께 알려주고, 설명을 그 용어로 다시 쓴다(pstack 0.15.51, M5-10).
- **no-prose:** 에이전트용 문서에서 강제할 수 있는 규칙은 코드·린트·테스트로 바꾸고, 남는 글은 blind ablation으로 거른다(pstack 0.15.51, M5-10).
- **statechart:** TLA+ 모델에 더해 Lean 4 증명을 Mermaid 차트로 보여주고, 증명되지 않은 틈까지의 최단 경로를 표시한다(pstack 0.15.51).
- **orc-mode:** 하위 에이전트가 가장 먼저 읽는 `worker.md`(pstack 0.15.46, M5-9).
- **README:** 네 하네스의 설치본 갱신 명령과 실행 위치를 한 절로 모았다.

### Changed

- upstream pstack `0.15.42`(`bf0c7cd`)에서 `0.15.51`(`aa9d1df`)까지 반영했다. skill 본문이 짧아졌고, Eval playbook에 사전 등록, 대조군, ablation, 반복 시행, 결정적 검사 우선 규칙이 들어왔다(M5-9, M5-10).
- **배포본:** upstream skill의 테스트 파일을 싣지 않는다. 하네스마다 약 3.8MB에서 0.8MB로 줄었다(M5-12).
- **upstream sync job:** pstack을 마지막으로 바꾼 커밋을 대상으로 삼아 다른 플러그인 변경으로 PR이 쌓이지 않고, 충돌이 나도 `dist/`를 빌드한다. `src/`에 남은 충돌 마커는 Tier 0 validate가 막는다(M5-11).
- **Tier 2:** routing e2e를 경우마다 두 번 돌리고 경우별 통과율을 요약에 보인다(M5-13).

### Removed

- **orc-mode:** Multi-phase plan playbook의 계획 골격과 `scripts/check-plan.mjs`(pstack 0.15.46).
- **architect, reflect:** upstream이 본문으로 합친 reference 파일(pstack 0.15.46).

## [0.2.0] - 2026-11-16

upstream: pstack 0.15.42 (`bf0c7cd`)

### Changed

- upstream pstack `0.15.42`(`bf0c7cd`)를 반영했다. `how`·`why` 단순화, statechart 수정, 역할별 모델 기본값 갱신을 orcstack의 네 하네스에 맞게 포팅했다.
- `setup-orcstack`이 추론 예산을 저장하고, Claude Code·Codex·oh-my-pi에서 각각 확인한 모델만 서로 분리된 사용자 파일에 기록한다.

### Bootstrap

- dstack 0.1.1 기준으로 개인 프로젝트용 orcstack을 구성했다. `orc-mode` 진입점과 제공 PNG를 사용한다.
- 두 플러그인 공존 시 선택을 요청하는 훅, 프로젝트 선택 파일, 세션 실행기를 추가했다.
- 회사 기록과 자산을 보존하는 dstack 변경 묶음 내보내기와 적용 확인을 추가했다.

아래 기존 항목과 0.1.1 이하 이력은 참조 dstack에서 가져온 기록이다. orcstack 게시나 실제 설치 실측을 뜻하지 않는다.

### Added

- **orcstack 활용하기 가이드:** `docs/guides/using-orcstack.md`. 도입 뒤 매일 쓰는 법과 문제 해결(M5-8).
- **README 빠른 시작:** 설치, preflight 점검, 전환, verify, 갱신 뒤 `adopt guard`까지의 순서와 preflight가 묻는 결정 표(M5-7).

## [0.1.1] - 2026-11-06

upstream: pstack 0.15.36 (`c742dd6`)

### Fixed

- **orc-mode:** SSOT 없는 저장소에서 게이트 뒤 playbook을 건너뛰던 문제. 코드나 문서를 바꾸는 작업은 playbook 단계를 할 일 목록에 옮긴 뒤 시작한다(M5-5).
- **adopt-orcstack:** `.claude/worktrees/` 같은 하위 git 작업 트리·서브모듈·중첩 clone의 파일을 대상 저장소 산출물로 세던 문제. 이제 읽지 않고 `detect`의 `nested`로 보고한다(M5-6).
- **preflight:** upstream pi(`.pi/`)를 지원 하네스처럼 보고하던 문제. `unsupportedHarnesses`와 `pi-harness` 결정으로 보고한다(SSOT §5, M5-6).

### Changed

- **guard 워크플로:** push는 기본 브랜치에서만 돈다. PR 브랜치에서 두 번 돌지 않는다. 기본 브랜치는 `adopt guard`가 `--branch` → `origin/HEAD` → `main` 순서로 정한다. 설치한 저장소는 `adopt guard`를 다시 실행하면 반영된다(M5-6).

## [0.1.0] - 2026-11-06

upstream: pstack 0.15.36 (`c742dd6`)

### Added

- **orc-mode 라우팅:** 작업을 받으면 유형(버그 수정, 기능, 리팩터링 등)에 맞는 playbook을 할 일 목록으로 연다. pstack `poteto-mode`를 orcstack용으로 옮겼다.
  - 게이트: 다른 워크플로 프레임워크(SDD, Spec Kit, Superpowers, pstack 라우터)가 섞여 있으면 멈춘다.
  - 정책: Planning SSOT에서 출발하고, 변경마다 brief를 쓰고, 오래 갈 결정은 ADR로 남긴다. 버그는 같은 표면에서 red를 본 뒤 고치고, 회귀 guard를 가장 낮은 안정 계층에 둔다(검증·기록 reference).
- **하네스 배포본 네 개:** Claude Code(SessionStart 훅), Codex(`AGENTS.md` 라우팅, 신뢰 승인 뒤 훅), oh-my-pi(`orcstack-omp`), opencode(skill 디렉터리 링크). 같은 원본을 하네스별 도구 이름으로 빌드한다(ADR-0003).
- **마켓플레이스:** `.claude-plugin/marketplace.json`(Claude Code, oh-my-pi), `.agents/plugins/marketplace.json`(Codex).
- **orcstack skill:** `adopt-orcstack`, `work-brief`, `adr`, `contract-inventory`, `cold-start-review`, `ci-tiers`, `test-audit`.
- **프로젝트 전환:**
  - `adopt-orcstack`: 기존 프레임워크 문서를 `docs/archive/`에 동결하고, 제품 의도를 SSOT로 옮기고, `AGENTS.md`의 orcstack 블록과 CI guard를 만든다.
  - 기존 기록 체계 채택: `.orcstack/config.json`의 `records`(ADR-0005).
  - git이 무시하는 문서는 옮기거나 세지 않는다.
  - 컷오버 brief와 되돌리기 기록을 남긴다.
- **에이전트용 전환 진입점:** `ADOPTING.md`와 `tools/orcstack.mjs`(`preflight`, `adopt`, `verify`, `install`)(ADR-0006, ADR-0007).
- **프로젝트 확장 지점:** 프로젝트가 `.orcstack/config.json`으로 orcstack playbook·skill을 끄고, 확장·대체하고, 전용 playbook을 더한다(ADR-0004).
- **모범 `AGENTS.md`:** orcstack 블록 계약(30줄 이하, 라우팅·기록 위치·검증 명령·금지 사항)과 가이드. 블록과 충돌하는 기존 줄을 `scaffold`가 보고한다.
- **upstream 파생과 sync:**
  - `tools/derive.mjs`·`tools/sync.mjs`: 결정적 파생과 3-way sync. fork는 `sync/forks.json`에 이유와 함께 둔다.
  - 주간 sync Action: 바뀐 것이 있으면 PR을 연다. 충돌을 푼 뒤에는 `sync.mjs --resolved`로 pin을 옮긴다.
- **릴리스:** `tools/release.mjs`(`prepare`, `notes`)와, `main`에 `VERSION`이 바뀌면 태그와 GitHub Release를 만드는 워크플로.
- **CI:**
  - Tier 0: 구조 검사(`validate`), 다른 프레임워크 산출물 차단, brief·ADR 입력 게이트, 승인된 ADR 수정 차단, 버전 일치.
  - Tier 1: 전체 테스트.
- **문서:** 사용자 기준 README와 하네스별 세팅, 운영 철학, Planning SSOT, ADR-0001~0007, 하네스 실측 기록, synapse-backend 파일럿 기록, upstream sync 운영 가이드.
