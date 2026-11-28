# MURIM — W05 INTEGRATION AND REVIEW

- Version: 1.0 / 2026-11-27
- Owner: WORLD & LORE / W05
- Content status: DRAFT (기존 확정 설정·실행 계약 보존)
- Implementation: 신규 미구현 / 검증 NOT RUN(게임); 문서 참조 검수 별도
- Repository baseline: `HSJUNGISME/murim@1e0aa839a437baf9b62d7745b655e9693ba1f953`
- W04 sources: CHARACTER_INDEX.md v0.1, CHARACTER_PROFILES_ALL_100.md v1.0 및 개별 100인 시트, TRAIT_LIBRARY.md v1.0.

## 1. 전달 범위
W05는 콘텐츠 설계 DRAFT 단계다. 저장소 원문을 수정하지 않았고 런타임 JSON을 생성하거나 배포하지 않았다. DEVELOPMENT에는 이 ZIP을 첨부해 기존 문서와의 통합 및 P2.2/P2.4 수용 순서 검토를 요청한다. 원본 W04 파일은 수정하지 않았다.

| 문서 | 주제 |
|---|---|
| FACTION_INDEX.md | 42개 세력 및 범주 |
| FACTION_PROFILES.md | 형성·자원·규율·권한·가입/탈퇴/승계·교차 갈등 |
| MARTIAL_ARTS_LIBRARY.md | 기존 12종 참조 및 신규 76종, 초식 후보 152개 |
| MARTIAL_LINEAGE.md | 학습 후보 연결, 사승 후보 및 창안/소실 |
| CHARACTER_MARTIAL_ASSIGNMENT.md | 100인 경지·습득/학습 후보 및 선행 검토 |
| REGIONAL_NARRATIVE_FOUNDATION.md | 12개 지역의 메인 서사 소재 (완성 사건 아님) |

## 2. 개발 경계
- P1.5: 신규 콘텐츠로 기존 기본 안정화와 이미지 적용 목표를 바꾸지 않는다.
- P2.1: 가족·생애·계승, 시기와 나이, 전수자 사망에 대한 기록.
- P2.2 A–F: 카드 공방 작은 집합, 실제 학습/초식 해금, 편성, 독립 NPC 전술, 부상·결과, 창안·전승. 새 76종의 카드 일괄 활성화 금지. 먼저 기존 12종 및 소규모 표본으로 시스템 검증.
- P2.3: 적성/발견 특성/천명과 학습·성장 연결; 미확정 Q05 유지.
- P2.4: 조직별 자원·권한·위임·분열·승계·경제·소식 전달. 42개 항목을 전부 단일 조직 객체로 생성하지 않는다.
- Alpha: 실제 지역 활성화에 맞춰 NPC·문파·무공을 점진적으로 수용; 기존 20/80 및 무공40/특성40 목표와 장기 100인/88무공/200특성 콘텐츠 목표는 별도.

## 3. 검수 결과(문서 구조)
| 항목 | 결과 |
|---|---|
| 세력 ID 중복 | 0 |
| 무공 ID/명칭 중복 | 0 |
| 무공 선행/세력/관련 NPC 참조 누락 | 0 |
| 무공 선행 후보 그래프 순환 | 0 |
| 100인 명부 및 개별 시트 ID | 100/100, 누락·중복0 |
| 배정 ID와 무공 참조 | 100/100, 누락0 |
| W04 선천 적성 후보 | 100개 원문 행 대조, 86개 참조/15종 ID 확인 |
| 지역 소재 참조 | 12/12, 배역의 초기 지역 일치 |
| 선행 학습 후보 점검 | 52건 목록화; 미확정, 자동 해결하지 않음 |
| 기존 12종 | ID·명칭·등급·초식·전수자·전수 가능 여부 원본 참조 요약 보존 |
| 기존 고정 5인 초기 상태 | realm0, qi/maxQi3, martial{} 보존 |
| 실제 게임 테스트·밸런스 | NOT RUN |
| GitHub 수정 | 없음 |

## 4. 남은 결정
고경지 후보의 구체 생애·실적/균형, 실제 사승·비급·지식·자원, 종교 규율/혼인, 본가와 지도자, 고정 인물 미배정 문파 충원, 조직 데이터의 단위, 무공 해금 수치와 판정, 실제 카드 및 전투 효과. 선행 후보 목록은 교육상 연결이며 hard gate 확정이 아니다. 신공과 현경 이상은 후속 서사/밸런스에 맡긴다. 문학 리서치는 W07 단계이며 이번 원고는 기존 프로젝트 세계관을 토대로 한 독자 창작이다.

## 5. DEVELOPMENT 전달용 문구
첨부 W05 문서는 WORLD & LORE의 DRAFT다. main 최신 코드/명세와 대조하여 기존 카탈로그 12종과 전수 계약, 고정 NPC 초기값, Q03/Q05, P2.2 CCG 확정 방향을 보존하고, 신규 76종/42개 세력 항목/100인 후보의 수용 계획을 작성한다. 신규 경지·사승·무공·조직 권한은 사용자 승인 전 CANON 또는 실제 데이터로 등록하지 않는다. 기존 소스와 충돌하는 내용은 충돌표로 기록하고 별도 결정 요청. 로드맵의 다음 핵심 시스템 개발을 방해하지 않도록 문서 통합과 구현을 분리한다. 기존 테스트는 그대로 유지한다.

## 6. 기준 자료
- [docs/WORLD_BIBLE.md](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/docs/WORLD_BIBLE.md)
- [docs/MARTIAL_ARTS_SYSTEM.md](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/docs/MARTIAL_ARTS_SYSTEM.md)
- [docs/CARD_COMBAT_SYSTEM.md](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/docs/CARD_COMBAT_SYSTEM.md)
- [docs/TRPG_RULEBOOK.md](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/docs/TRPG_RULEBOOK.md)
- [docs/CHARACTER_SYSTEM.md](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/docs/CHARACTER_SYSTEM.md)
- [docs/DECISION_LOG.md](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/docs/DECISION_LOG.md)
- [src/data/martial_catalogue.json](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/src/data/martial_catalogue.json)
- [src/data/content.json](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/src/data/content.json)
- [src/engine/game.ts](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/src/engine/game.ts)
