# MURIM — WORLD & LORE v1.0

2026-11-28 | W01–W12 기존 저작 자료 통합 + W13 집중 검토 + W14 인계 | DRAFT (승인 전)

GitHub 최신 main 확인: `1e0aa839a437baf9b62d7745b655e9693ba1f953`. 본 패키지는 WORLD & LORE 문서의 통합 저작본으로, 현행 게임 빌드·CANON 승인·실행 데이터의 배포물이 아니다. 기존 자료의 원문을 보존하고 통합 색인·상태·검토 및 인계 레이어를 추가했다. 원본 195개 파일(개별 시트/통합 열람본 포함), 552개 저작 ID를 확인했다. 연애 20명은 100인과 중첩되고, 각 메인의 장면·판정은 별도 이야기로 추가 집계하지 않는다.

## 먼저 읽을 문서
| 문서 | 역할 |
|---|---|
| [W13_REVIEW.md](09_INTEGRATION/W13_REVIEW.md) | 충돌·남은 의존성·검수 경계 |
| [W14_HANDOFF.md](09_INTEGRATION/W14_HANDOFF.md) | DEVELOPMENT/ART DIRECTION 인계 및 Codex 프롬프트 |
| [CONTENT_INDEX.md](09_INTEGRATION/CONTENT_INDEX.md) | 552개 ID, 제목, 지역, 원고 파일 |
| [WORLD_LORE_REGISTRY.json](09_INTEGRATION/WORLD_LORE_REGISTRY.json) | 인물·특성·세력·무공·사건의 저작 참조 데이터 (runtimeCompatible=false) |
| [W13_EDITORIAL_PATCHES.md](09_INTEGRATION/W13_EDITORIAL_PATCHES.md) | 8개 조건부 추가 원고, DRAFT |
| [SOURCE_MANIFEST.json](09_INTEGRATION/SOURCE_MANIFEST.json) | 원본 경로·SHA256·바이트 |
| [REFERENCE_CHECK.json](09_INTEGRATION/REFERENCE_CHECK.json) | 실제 이번 구조 검사 결과 |

## 자료 계층 및 정본 후보
| 디렉터리 | 내용 | 우선 참조 |
|---|---|---|
| 00_ARCHIVE | 초기 인물 원형 | 원형 DRAFT. 최신 명부·개별 시트보다 우선하지 않음 |
| 01_CHARACTERS | W02–W04 명부/특성/5인 기존 원고/12지역·100인 개별 시트 | CHARACTER_INDEX, TRAIT_LIBRARY, profiles/NPC-###.md; 통합본은 열람용 |
| 02_FACTIONS_MARTIAL | W05 세력42, 무공88·초식176, 계보, 100인 배정 | FACTION_INDEX, MARTIAL_ARTS_LIBRARY, MARTIAL_LINEAGE, CHARACTER_MARTIAL_ASSIGNMENT |
| 03_RELATIONS_RESEARCH | W06 관계·은원·가족·사승·연애 골격 및 W07A 첨부 문학 표본 연구 | CHARACTER_RELATIONS, ROMANCE_LIBRARY, LITERARY_CORPUS_ANALYSIS |
| 04_NARRATIVE_METHOD | W07B 작품 리서치와 W08 서술 규격 | LITERARY_RESEARCH, NARRATIVE_STYLE_GUIDE, NARRATIVE_MASTER_PLAN |
| 05_MAIN_CAMPAIGNS | W09 12지역 메인·사천 분기·공통 규격 | 해당 지역 원고 및 W09_SHARED_CONTRACT |
| 06_SUB_EVENTS | W10 120편 | 해당 지역 원고 및 W10_SHARED_CONTRACT |
| 07_PERSONAL_ROMANCE | W11 100인 개인·20인 연애 | 해당 지역 원고·ROMANCE_ARCS_20·W11_SHARED_CONTRACT |
| 08_RANDOM_ENCOUNTERS | W12 300종 및 저작 JSON | 유형 원고·W12_SHARED_CONTRACT·W12_AUTHORING_DATA |
| 09_INTEGRATION | W13/14 검토·인계·색인 | 원본 보존용 연결 레이어 |

W01은 현행 [저장소 기준](https://github.com/HSJUNGISME/murim/tree/1e0aa839a437baf9b62d7745b655e9693ba1f953)과 [WORLD_BIBLE](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/docs/WORLD_BIBLE.md), [DECISION_LOG](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/docs/DECISION_LOG.md), [DEVELOPMENT_ROADMAP](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/docs/DEVELOPMENT_ROADMAP.md)을 우선한다. 저장소 문서를 별도 복제하거나 덮어쓰지 않는다.

## 수량과 상태
| 항목 | 저작 풀 | 현재 실행 기준(저장소 기록) |
|---|---:|---|
| 고정 NPC | 100 | 5 고정 + 15 가변 |
| 특성 | 200 | 15 |
| 조직/범주 | 42 | 소속 문자열 중심, 조직 엔진 미구현 |
| 무공 | 88 | 12 설정/6 전수·수련 |
| 초식 | 176 | 상세 카드 공방 미구현 |
| 지역 메인 | 12 | 사천 3거점·2경로의 기존 유한 캠페인 |
| 서브 | 120 | 신규 미구현 |
| 개인 | 100 | 신규 미구현 |
| 연애 | 20 | 신규 미구현 |
| 랜덤 | 300 | 신규 미구현 |

기존 34편/등록 정의52는 위 저작 풀과 다른 집계다. 신규 자료는 DRAFT, 이번 검토/인계 완료는 CANON이나 IMPLEMENTED가 아니다. W13 전수 문학 감수와 게임 검증은 남아 있다. W14는 전달용 산출물 작성 완료, 개발/아트 실제 수용·등록은 미진행. 원작 3종 TXT와 스크린샷·이미지 등 별도 자료는 포함하지 않았다. 원본 분석 문서에서 파일명과 줄 범위 등 참조를 유지한다. 이전 단계별 중복 ZIP/중복 master는 제외하고 원고 자체를 포함한다. 원본 파일명은 유지했지만 디렉터리를 통합했으므로 기존 문서 속 상대 링크/이전 경로 문구는 이 README와 색인을 우선하여 해석한다.
