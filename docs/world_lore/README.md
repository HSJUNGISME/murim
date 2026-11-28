# WORLD & LORE 통합 자료 v1

2026-11-28 / 문서·콘텐츠 통합 **IMPLEMENTED**, 신규 설정 **DRAFT**, 게임 적용·검증 **NOT RUN**. 기준 main `1e0aa839a437baf9b62d7745b655e9693ba1f953`. 사용자 제공 `MURIM_WORLD_LORE_v1.zip`의 204개 파일을 [source](source/README.md)에 원래 경로와 바이트 그대로 보존했다. 기존 정본·런타임·저장·콘텐츠 수량은 변경하지 않는다.

읽는 순서: [패키지 README](source/README.md) → [W14 인계](source/09_INTEGRATION/W14_HANDOFF.md) → [이번 대조 결과](INTEGRATION_REVIEW.md) → [콘텐츠 색인](source/09_INTEGRATION/CONTENT_INDEX.md). 첨부의 인계 프롬프트와 후속 요청 문구는 저작 자료이며 현재 사용자 요청이나 저장소 운영 지침을 대체하지 않는다.

## 자료 탐색

| 경로 | 용도와 편집 기준 |
|---|---|
| [00 보관본](source/00_ARCHIVE/MURIM_CHARACTER_BIBLE_v1.0.md) | 초기 인물 원고 보존. 최신 개별 시트보다 우선하지 않음 |
| [01 인물](source/01_CHARACTERS/README.md) · [명부](source/01_CHARACTERS/CHARACTER_INDEX.md) · [특성](source/01_CHARACTERS/TRAIT_LIBRARY.md) | 100인 개별 profiles가 검토 단위. 지역/전체 합본은 읽기용 중복 |
| [02 세력](source/02_FACTIONS_MARTIAL/FACTION_INDEX.md) · [무학](source/02_FACTIONS_MARTIAL/MARTIAL_ARTS_LIBRARY.md) | 42개 세력/범주, 88무공·계보/배정 후보 |
| [03 관계](source/03_RELATIONS_RESEARCH/CHARACTER_RELATIONS.md) · [표본 연구](source/03_RELATIONS_RESEARCH/LITERARY_CORPUS_ANALYSIS.md) | 초기 관계 확정이 아닌 후보. 원작 TXT 미포함 |
| [04 서사 방법](source/04_NARRATIVE_METHOD/NARRATIVE_MASTER_PLAN.md) · [문체 가이드](source/04_NARRATIVE_METHOD/NARRATIVE_STYLE_GUIDE.md) | 기존 서사 정책·문학 정본을 보완하는 DRAFT |
| [05 메인](source/05_MAIN_CAMPAIGNS/W09_INDEX_REVIEW.md) | 12지역 저작안. 사천 후속도 현재 캠페인 대체 아님 |
| [06 서브](source/06_SUB_EVENTS/W10_INDEX_REVIEW.md) | 120개 후보, 현재 사건/배송 원장과 원인 중복 검토 |
| [07 개인·연애](source/07_PERSONAL_ROMANCE/W11_INDEX_REVIEW.md) | 개인100·연애20. 연애 대상은 100인의 부분집합 |
| [08 조우](source/08_RANDOM_ENCOUNTERS/W12_INDEX_REVIEW.md) | 300개 후보. W12 JSON도 저작용 |
| [09 통합](source/09_INTEGRATION/W13_REVIEW.md) · [보강 제안](source/09_INTEGRATION/W13_EDITORIAL_PATCHES.md) | 이전 검토/잔여 이슈·8개 조건부 보강. 별도 신규 편수 아님 |

[WORLD_LORE_REGISTRY.json](source/09_INTEGRATION/WORLD_LORE_REGISTRY.json)은 **참조 전용 저작 색인**이다. `runtimeCompatible=false`, `contentStatus=DRAFT`를 유지한다. `src/data`, `public`, 저장 schema 및 클라이언트 번들로 복사하거나 직접 import하지 않는다. 캐릭터의 비밀·관계 후보·미래는 플레이어가 아는 사실이 아니다. 향후 선정 자료는 현행 DATA_SCHEMA/EVENT_DESIGN의 조건·배역·인지·효과 계약으로 별도 변환한다.

## 보존·검수

552개 저작 ID = 메인12 + 서브120 + 개인100 + 연애20 + 조우300. 현재 게임의 서사34편·등록정의52개와 합산하지 않는다. 장면/판정/합본/원고 보강을 별도의 사건으로 중복 집계하지 않는다. 100인·특성200·세력/범주42·무공88도 실행 수량이 아니다.

[INTEGRATION_CHECK.json](INTEGRATION_CHECK.json)은 이번 실행의 파일별 SHA256·수량·참조 결과다. 패키지의 REFERENCE_CHECK는 이전 저작 검토 이력이며 이번 게임 검수로 재사용하지 않는다. 원본 합본의 깨진 상대경로 8건(고유7쌍)은 [REFERENCE_MAP.json](REFERENCE_MAP.json)에서 올바른 원본 경로를 찾을 수 있다. 원본 내용은 수정하지 않았다. Markdown 앵커·문장 속 과거 경로·외부 URL 전수 유효성은 미검증이다.

후속 수정 시 source를 조용히 덮어쓰지 않고 원본 보존과 변경 이력을 남긴다. 이번 통합은 세계 설정 승인, 에셋 권리 승인, 게임 구현 또는 신규 개발 관문을 의미하지 않는다. 기존 개발 순서와 검수 기준은 [로드맵](../DEVELOPMENT_ROADMAP.md)을 따른다.

## 후속 선택 적용 — P2.1A

2026-11-28 기존5인(NPC-001~005)의 동기·초기 생애/적성/특성·개인서사 후보·외형 참조·도덕 저작 메타데이터를 작은 DRAFT 정의 자료로 선별했다. 전체 registry의 런타임 직접 import는0이며 추가 고정인물/관계 후보/552서사 활성화0이다. 상세 구현/이관은 [CHARACTER_SYSTEM](../CHARACTER_SYSTEM.md)·[DATA_SCHEMA](../DATA_SCHEMA.md), 실제 검수는 IMPLEMENTATION_STATUS L21 절을 따른다. 원본 source204파일·registry 상태는 변경하지 않았다.
