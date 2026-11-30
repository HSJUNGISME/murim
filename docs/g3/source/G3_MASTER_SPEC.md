# MURIM G3 — 사천 편 통합 개발 명세

2026-11-30 / REVIEW / 기준 main `1d0d7cab43d1bfbe8a041df20a082fffa8eca99c` / 구현 미실행.

## 목표와 권한
Story-driven Wuxia RPG. 서장→제1장→제2장→자유 후일담의 연속 플레이를 제공한다. 단일 생애, 독립 NPC, 실제 인과, 지식 경계, D20 및 1대1 카드 공방, 기존 시간·저장 계약은 유지한다. 140개 저작 단위는 DRAFT이며 독립 이벤트 140개 또는 구현 완료를 의미하지 않는다. 기존 W01–W15와 최신 코드가 우선이며 충돌은 DECISION_REVIEW에 남긴다. 사용자의 진행 승인으로 미확정 설정 전체를 CANON으로 승격하지 않는다.

## 전달 자료
- G3_DECISION_REVIEW.md: 기존 결정, 승인 필요 사항, 중복 정리.
- G3_CHARACTER_BIBLE.md: 11인 및 대화 지침. 새 6인은 문서 ID와 runtime ID를 분리한다.
- G3_ROMANCE_DESIGN.md: 현행 social/bonds 기반, 심상인 후보와 연애 원고.
- G3_STORY_ARCHITECTURE.md: 다중 장, 성도연무회, W09 최소 구현.
- G3_NARRATIVE_STYLE_GUIDE.md: V2 저작 규격.
- G3_SCENARIO_LIBRARY.md: 140개 장면의 편집·축약 통합 원고(대사/선택/조건/후속). 대화 원문 전량의 무손실 사본이 아님.
- G3_SCENE_REGISTRY.json: 같은 140개 ID의 저작용 데이터. runtimeCompatible=false, autoApply=false.
- G3_ARTWORK_MAPPING.json: 동일 ID별 기존 에셋 후보. 실제 시각 확인과 적격 바인딩 전 활성화 금지.
- G3_ARTWORK_PRODUCTION.md: 15개 신규 후보.
- G3_IMPLEMENTATION_PLAN.md: G3A–H 구현, 검수 게이트 및 완료 기준.
- G3_CODEX_PROMPT.md: Codex 전달용 요청.
- VALIDATION.md: 패키지 자체 구조 검사와 한계.

## 우선순위
P0: 기존 장/저장 호환, 신규 고정 NPC 6인, 다인물 대화, 제1장/제2장 최소 연속 경로, 현행 사회·전투·시간 처리 연결. P1: 실제 연무회·W09 제한 공급과 세 히로인별 첫 만남/갈등/상호 의사/후일담. P2: 기연·일상·추가 CG 등 의존성 확보된 장면. 필요한 기능이 없는 장면은 원고로 보존하고 미활성으로 보고한다. 전체 장면 활성화 수를 목표로 테스트를 약화하지 않는다.

## 정본 확인
repo의 docs/DECISION_LOG.md, IMPLEMENTATION_STATUS.md, STORY_ARCHITECTURE.md, CHARACTER_SYSTEM.md, CAMPAIGN_SYSTEM.md, WORLD_SIMULATION.md, NARRATIVE_POLICY.md, ASSET_REGISTRY.md, W04/W08/W09/W11/W12/W15. 코드: src/engine/storySchema.ts, storyDirector.ts, bonds.ts, socialSchema.ts, gameMaster.ts, combat.ts, time.ts, assets.ts, dialogueSchema.ts, src/data/chapter_01.json, assets.json. 최신 main이 변경되면 diff 후 적용하며 본 패키지의 기준 SHA로 덮어쓰지 않는다.
