# 武林 · MURIM

A Life in Jianghu | 개발 명세 v1.0 | 2026-11-26

개인 창작 프로젝트. 한국어 싱글 플레이 텍스트 기반 무협 TRPG의 **미완성 P1 시제품**이다. 사천에서 짧은 인연과 선택의 결과를 플레이할 수 있다. 목표한 P1 검수 전체를 충족한 버전은 아니다. 현재 범위와 부족한 기능은 `docs/IMPLEMENTATION_STATUS.md`를 참조한다.

## 로컬 실행

Node.js 24.22.3과 npm 환경에서 검증했다. 프로젝트 폴더에서 다음을 실행한다.

```sh
npm install
npm run dev
```

기존 v1 저장은 검증 후 v2로 불러오며, 다음 저장 시 직전 데이터는 백업된다. 터미널에 표시된 로컬 주소를 브라우저에서 연다. 계정, 서버 API 또는 AI는 필요하지 않다. 저장은 브라우저의 IndexedDB에 기록되므로 기기를 바꾸거나 브라우저 데이터를 지우기 전에 저장 화면에서 파일을 내보내야 한다.

검증 명령:

```sh
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

브라우저 테스트에는 Playwright의 Chromium과 로컬 포트 실행 권한이 필요하다. 기존에 Node가 없거나 npm이 없는 환경에는 별도로 Node.js와 npm을 설치해야 한다.

성도에서 평민으로 시작하면 **이곳의 사연**에서 표행 장부, 추천장, 약방 외상 장부 사건을 선택할 수 있다. 플레이어가 발송을 본 뒤에도 소식과 물품은 게임 시간에 맞춰 도착한다. 답신은 기록 탭에서 다시 읽을 수 있다.

## 문서 구성 및 우선순위

- `AGENTS.md`: 구현 절차와 개발 불변조건.
- `docs/PROJECT_SPEC.md`: 사용자 확정 사항 및 목표.
- `docs/DECISION_LOG.md`: 결정 기록 및 설계 충돌 정리.
- `docs/WORLD_BIBLE.md`: 시대, 지리, 세력, 무학 세계관.
- `docs/CHARACTER_SYSTEM.md`: 생성, NPC, 인연, 가족, 기억, 계승.
- `docs/TRPG_RULEBOOK.md`: 수치와 행동·전투·성장 규칙.
- `docs/WORLD_SIMULATION.md`: 세계 시간, 인구, 정치, 경제, 정보.
- `docs/EVENT_DESIGN.md`: 사건 조건, 선택, 인과관계, 서사 및 AI 경계.
- [행동 시스템](docs/ACTION_SYSTEM.md), [서사 정책](docs/NARRATIVE_POLICY.md), [서사 엔진](docs/NARRATIVE_ENGINE.md)은 확정된 창작 기준과 차기 구현 계약을 담고 있다.
- `docs/GAME_DESIGN.md`: 플레이 경험과 화면 흐름.
- `docs/UI_DESIGN_SYSTEM.md`: 시각 및 접근성 기준.
- `docs/DATA_SCHEMA.md`: 데이터 계약과 저장 구조.
- `docs/PROTOTYPE_CONTENT.md`: 사천의 콘텐츠 초기 명세.
- `docs/DEVELOPMENT_ROADMAP.md`: P0/P1/P2/Alpha/공개 단계 구분.
- `docs/ACCEPTANCE_TESTS.md`: 구현 완료 기준.
- `prompts/01_INITIAL_DEVELOPMENT.md`: 최초 Codex 작업 지시.

사용자가 직접 확정한 사항은 PROJECT_SPEC/DECISION_LOG에 기록한다. 충돌 시 사용자 확정 사항 > AGENTS의 안전·정합성 원칙 > 해당 분야 명세 > Prototype 임시값 순으로 판단한다. 구현 범위는 DEVELOPMENT_ROADMAP의 현재 단계가 우선한다. 충돌이 해결되지 않으면 임의로 정책을 변경하지 말고 기록한다.

## 검증 범위

본 패키지는 대화에서 확정한 기획을 재구성한 것이다. 외부 게임의 원본 코드, 전체 시나리오 또는 밸런스를 분석한 것이 아니다. 수치·인물·사건·일정·예상 성능은 구현 및 플레이 테스트 전의 가안이며, 공식 기술 문서로 확인한 내용과 게임 창작 설정을 구분한다.

기술 참고: [OpenAI Codex 개발 워크플로](https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex), [Cloudflare React 배포](https://developers.cloudflare.com/pages/framework-guides/deploy-a-react-site/), [Cloudflare Git 연동](https://developers.cloudflare.com/pages/configuration/git-integration/), [MDN 저장 용량 및 삭제](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria).

## P1.2 플레이

**직접 만들기** 또는 **무작위 생성**으로 시작한다. 현재 장면의 **교류**에서 인물을 골라 대화, 거래, 도움 요청, 설득 등을 시도한다. 당소연에게서 도착한 요청은 장면에 별도로 열린다. 모바일에서는 상단 **메뉴**에서 인물 시트·무공·기록을 열고 장소 버튼에서 주변 인물과 소식을 확인한다. [PC 화면](docs/screenshots/p1.2/03-scene.png) · [모바일 화면](docs/screenshots/p1.2/09-mobile-scene.png)

## P1.3 자율 인물

사천에는 고정 인물 5명과 시드에서 생성한 인물 15명이 살아간다. 게임 시간을 보내면 각자의 목표와 자원에 따라 일하고 쉬거나, 수련·이동·거래·교류를 한다. 현재 거점에서 본 활동과 실제로 도착한 부탁이 장면과 기록에 남는다. 과거 v1·v2 저장도 읽을 수 있다. 검수 결과와 실제 콘텐츠 수는 IMPLEMENTATION_STATUS의 P1.3 항목에 기록한다.
