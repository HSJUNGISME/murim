# DEVELOPMENT ROADMAP v1.1

## P2.3 통합 순서 (2026-11-29)

V3 완료 기준 f6f2266 위에서 A 조건부 인물 생성 → B 능력/적성 → C 특성/발견 → D 성격/경험 변화 → E 천명/희귀 시작 → F 난이도/저장 모드를 최소 플레이 범위로 연결한다. 실제 수량/검증과 미완료 범위는 IMPLEMENTATION_STATUS를 따른다. 다음 핵심 개발은 **P2.4 World Dynamics**다.

저작200특성·고정100인/88무공/176초식·552서사의 일괄 활성화, 전체 역사/시간 역행·자유 빙의, 독학(毒學)/확장 적성·40특성 Alpha 목표, 장편 인물 변화·가족/세대·고급 경제 난이도/전술과 종합 품질 검수는 기존 후속 목표로 보존한다. P2.3의 DRAFT 계수를 Q03/Q05 확정으로 대체하지 않는다.


사용자가 지정한 개발 순서를 사용한다. 구현 상태는 PROJECT_SPEC의 다섯 상태, 검증 상태는 PASS·PARTIAL·FAIL·NOT RUN으로 별도 기록한다. 아래 단계 완료 판정은 이번 감사에서 기준을 낮추어 부여하지 않았다. 현재 코드는 P1.3 기반·P1.4A 캠페인 세로 단면·P1.4B 맥락 대화·P1.4C 조우/과제·목표를 포함하며 전체 P1 품질·콘텐츠 검수는 남아 있다.

| Phase | Scope | 선행 조건 | 완료 기준 | 구현 상태 / 현재 검증 |
|---|---|---|---|---|---|
| P1.0 | Core Prototype | 기존 파일·실행 환경 확인 | 생성·명령·RNG·D20·사천·기초 행동·저장, E/W/S/U의 해당 필수 조건 | PARTIAL / 기초 회귀 PASS, 전체 기준 PARTIAL |
| P1.1 | Event & Causality | P1.0 시간·원자성 | 배역·조건·기한·연쇄·정보 지연·중복 방지·저장 재개. 미개입 시 실제 분기 | PARTIAL / 아크·배송·배역 회귀 PASS, 모든 반복 정책·범용성은 PARTIAL |
| P1.2 | Universal Action & UI | 공통 사건·공개 projection | 대상·비용·판정·효과 공통화, UI V2, 키보드·반응형·스키마 호환 | PARTIAL / 자동 회귀 PASS, 전체 접근성·깊은 사회/성장 규칙은 PARTIAL |
| P1.3 | Character Autonomy | 공통 행동·예약 처리 | 고정 5·가변 15명, 성격·가치·목표·지식, 독립 일정·관계·후속 이야기, 다중 시드 장기 정합성 | PARTIAL / A13 자동 시나리오 PASS, 서사 깊이·플레이 검수 NOT RUN |
| P1.4A | Campaign & GM Foundation | P1.3 인과·공통 행동 기반 | 성도 갈등·단계 대화·단서·3접근·실제 결과·후속 장면·독립 진행·저장·회귀 검수 | IMPLEMENTED(세로 단면) / C14 자동 PASS, 사용자30분 NOT RUN·세부 DRAFT |
| P1.4B | Dynamic Dialogue | P1.4A 장면/지식 경계 | 인물별 맥락 화제·기억·거절·후속 기회·반복 억제 일반화 | IMPLEMENTED(이번 유한 화제 범위) / D14 자동 PASS·사용자30분 NOT RUN |
| P1.4C | TRPG Experience | 캠페인·대화의 실제 경로 | 상황→목적→접근→판정→결과→새 상황의 연속성·실패/이탈·플레이 경험 | IMPLEMENTED(유한 GM/3조우/8목표) / X14 자동 PASS·사용자30분 NOT RUN |
| P1.4D | Content & Campaign Expansion | P1.4A~C와 편성 결정 | 고정 인물별 깊이·캠페인/Personal Hooks·원래30개 목표·반복/막다른 길 보완 | IMPLEMENTED(14편·12설정/6전수) / C15 자동 검수·사용자30분 NOT RUN |
| P1.5 | Basic Stability & Image Integration | P1.4D 실제 경로·확정 디자인/권리 정책 | 기본 실행·저장·진행 안정화, 적격 이미지 적용/텍스트 fallback. 미검수는 아래 계획에 보존 | IMPLEMENTED(기본 안정화·5유형 표시 환경, 후속 Artwork v1.1의173후보/15실제 이미지) / P15 기본·관련 브라우저 PASS, 종합 검수 NOT RUN |
| P2.1 | Life & Family | 치명 오류 없음·현재 저장 호환 기준. P1.5 종합 검수 완료를 필수 관문으로 두지 않음 | 출생·나이·가족 독립 생애·사망·열전·적격 계승 1회, 제한 상속 | IMPLEMENTED(최소 통합 생애), 세부 정책 DRAFT·장편/종합 검수 잔여 |
| P2.2 | Martial Arts | 공통 행동·생애와 성장 자료 | 상세 교환·부상·유동적 한계·독자 무학·전승·실전, 판정·계보 정합성 | IMPLEMENTED(제한1대1·6무공/12초식/창안) / 자동 검수, 종합 품질 잔여 |
| UI/UX V3 | Play Experience Redesign | P2.2·Artwork v1.1 | 7탐색/화면별 작업 공간·인물/무학/세계 연계·세션/공방·비공개·기존 검수 보존 | IMPLEMENTED(현재 시스템 UI), 검수는 IMPLEMENTATION_STATUS UV3 |
| P2.3 | Character & Fate | UI/UX V3·P2.1 인물/이관 | 적성·발견 특성·난이도/운명 분리, 희귀 회빙환·철인 자율 제한 | PLANNED / NOT RUN |
| P2.4 | World Dynamics | 생애·관계·조직 모델 | 경제·조직 권한·갈등·승계/멸망·위임, 30년 자동 정합성 | DEFERRED / NOT RUN |
| Alpha | World Expansion & Quality | P2 시스템·관련 핵심 경계 검수 | 추가 상세 지역·원거리/근거리 차등·다세대·100년 검증·기존 기록/상태 보존, 고급 최적화·전체 접근성·브라우저 호환성·종합 품질 집중 검수 착수 | DEFERRED / NOT RUN |
| Beta | Public Release & Quality | Alpha 안정성·플레이 검수 | 공개 준비·모바일/복구·저장 호환·크레딧/운영과 종합 품질 집중 검수, 별도 배포 승인 | DEFERRED / NOT RUN |
| P3 | Advanced AI Game Master | 검증된 규칙 엔진과 권한·정보 경계 | 자유 입력 해석·제한된 명령·서술 fallback, 사실 결정 권한 제한·비용·실패 검수 | DEFERRED / NOT RUN |

## 보존한 수량·품질 목표

기존 P0는 P1.0의 환경 초기화에 포함한다. 종전 P1/P2 묶음은 위 단계로 세분했다. 과거 로드맵 원문은 [보관본](archive/DEVELOPMENT_ROADMAP_before_v1.1.md)에 남긴다.

| 항목 | 기존 P1 목표 | 현재 | 이후 목표의 성격 |
|---|---|---|---|
| 지역·거점 | 사천 1개·3거점 | 세 거점·두 이동로 | Alpha 상세 지역 3, 장기 15개 이상은 기존 확장 목표 |
| NPC | 고정 5·가변 15 | 5·15 | Alpha 고정 20·가변 80, 장기 수천 인물은 DRAFT 규모 |
| 무공·특성 | 무공 12 데이터·4종 이상 사용, 특성 15 | 무공12설정/6전수·특성15 | Alpha 각각 40, 장기 수백은 DRAFT 수량 |
| 사건/규칙 | 30 | 서사34편·등록정의52개 | 집계 기준 차이를 해소하며 30개 목표를 보존. Alpha 220은 DRAFT 편성 |
| 기간 | 자동 5년 | 5개 시드의 5년 표본 | P2.4 30년·Alpha 100년 검증 목표 |

P1.4에서는33개 등록 정의를30편의 완성 서사로 환산하지 않는다. 기준 편성은 CONTENT_GUIDELINES와 PROTOTYPE_CONTENT에서 관리한다. 규모 수치와 밸런스는 사용자 확정과 개발 가안을 구분한다.

## 완료와 배포

최신 우선순위는 [AGENTS](../AGENTS.md)와 DECISION_LOG DEV-01~04를 따른다. P1.5A~C를 필수 순차 단계로 만들지 않는다. 치명적인 문제가 없으면 P2.1 이후 기능/콘텐츠 개발을 우선하며, 이번 정책 조정 자체가 P2.1 구현 착수를 의미하지는 않는다.

기존 P1.5의 최초5분·30분 사용자 플레이·PC/모바일 사용성/재미·S03/U05·전체 P1 검수 목표는 삭제하지 않는다. 관련 시스템의 중요 변경/마일스톤과 Alpha~Beta 집중 검수 계획으로 유지한다. 장기 시뮬레이션·모든 분기·다중 브라우저·실기기·저속망/극단적 장애도 같은 기준으로 배치한다. 미실행 항목은 NOT RUN이며 수행 시 실제 결과를 갱신한다. 데이터 손실/저장 파괴/진행 불능/정보 노출/핵심 규칙 위반을 이 일정 때문에 미루지 않는다. 종합 검수를 뒤로 배치해도 개별 검수의 통과 조건과 실제 공개 전 품질 목표는 그대로다.

검수 ID별 조건·실제 플레이·미구현 항목을 함께 대조한다. 기능의 구현·검증·이야기의 연속성과 재미를 각각 평가한다. 30분 플레이는 PLAYTEST_PROTOCOL에 따라 실제로 수행한 경우에만 완료로 기록한다.

GitHub main 동기화는 코드 공개 작업이다. Cloudflare 연결, 도메인, 자동 배포와 실제 웹게임 공개는 별도 운영 작업이다. 종전 Cloudflare Pages 설정 예시는 보관본의 DRAFT 제안이며 이번 명세에서 배포를 실행하거나 서비스 구성을 확정하지 않는다.

## P1.4A 분할 근거

2026-11-27 사용자 TRPG 재설계 요청으로 기존 P1.4 Content & Narrative를 A~D로 세분했다. 원래30개 사건/규칙·12무공·P1 전체 검수와 장기 목표를 유지한다. P1.4A 세로 단면은 P1.4 전체 완료가 아니며 사천 밖 확장·전체 Dynamic Dialogue·고급 전투·AI는 포함하지 않는다. CAMPAIGN_SYSTEM/GAME_MASTER/SCENE_SYSTEM/DIALOGUE_SYSTEM과 실제 IMPLEMENTATION_STATUS를 참조한다.

## P1.4D 반영 및 P2.2 분할 (2026-11-27)

P1.4D는 기존20+신규14=34편·유한 캠페인 후속4·고정5인 후속·12무공 설정과6실제 전수/수련·후속 화제/아트 연결의 구현 범위다. 전체 최초30목표와 플레이 깊이 검수는 PROTOTYPE_CONTENT의 항목별 상태를 유지하며 숫자로 완료를 대체하지 않는다. 실제 검증과 P1.5 선행 미검수는 IMPLEMENTATION_STATUS를 따른다.

P2.2를 A Card Combat Prototype → B Martial Arts Collection → C Deck & Synergy → D Combat AI & Resolution → E Injury & Consequence → F Martial Arts Creation으로 세분한다. 사용자 확정 방향은 TRPG×CCG×WUXIA, 무공세트/초식카드·도감/편성/합·Contextual Hand 우선 검토·기존 D20/경지/독립 NPC·실제 결과다. 상세 산출/검증은 CARD_COMBAT_SYSTEM의 정본에 둔다. 여섯 단계 모두 PLANNED/NOT RUN이며 P1.4D에서 상세 카드 전투를 구현하지 않는다. Q03/Q05와 기존 후속 목표는 보존한다.

## WORLD & LORE 선택 활용 (2026-11-28)

[저작 풀](world_lore/README.md)은 단계별 선택 참고 자료이며 일정·선행 조건·현재 실행 수량·기존 미완료 목표를 변경하지 않는다. P1.5 기존5인/3거점 → P2.1 인물·가계·개인 서사 → P2.2A~F 무학·사승 → P2.3 특성/과거 → P2.4 조직·경제 → Alpha 이후 활성 지역의 캠페인/조우 순으로 필요한 부분만 검토한다. [의존성 표](world_lore/INTEGRATION_REVIEW.md)를 참조한다. 100인/200특성/88무공/552저작안을 Alpha 수량 목표로 치환하거나 일괄 구현하지 않는다. P2.1 우선 개발과 DEV-01~04를 유지한다.

## P2.1 후속 순서 (2026-11-28)

사용자 최신 요청에 따라 P2.1을 다음 단위로 진행한다. 기존 출생/가족 독립 행동/열전/적격 계승·제한 상속 목표는 모두 보존한다.

| 단계 | 범위·선행 의존성 | 상태 |
|---|---|---|
| P2.1A Character Lifecycle | 인물 정의/상태·공통 접근,360일 출생/생일/나이/단계·기록·기존 v1/v2 이관 | IMPLEMENTED(이번 기반 범위), 자동 L21 검증. 전체 생애 아님 |
| P2.1B Relationship Foundation | A의 실제 인물/시간/기억 기반 방향성6축·관계 유형·은원/동의 기초. 기존 신뢰/배송 인과 보존 | IMPLEMENTED(최소 범위) / 자동 검수 결과는 IMPLEMENTATION_STATUS |
| P2.1C Romance & Social Bonds | B 선행. 성인 간 상호 의사·여러 사회적 유대. 단일 호감/고정 공략 순서 배제 | IMPLEMENTED(최소 범위) / 자동 검수 결과는 IMPLEMENTATION_STATUS |
| P2.1D Marriage & Family | B/C·생애 선행. 혼인·부모/자녀·가족 독립 행동·나이/혈연 무결성. 출생 시작 확장 검토 | IMPLEMENTED(최소 범위) / 자동 검수 결과는 IMPLEMENTATION_STATUS |
| P2.1E Death & Succession | 가족/관계·실제 생존 후계자·소유/지식 경계·열전/제한 상속·같은세계 계승. Q03 미확정 결정 검토 | IMPLEMENTED(최소 범위) / 자동 검수 결과는 IMPLEMENTATION_STATUS |

DATA_SCHEMA의 종전 관계6축 P2.3 배치는 **SUPERSEDED → P2.1B**다. P2.3 특성/운명 개발 목표를 삭제하지 않는다. W&L 관계 후보304/181쌍·연애20는 B~D의 저작 참고이며 이미 성립한 관계로 등록하지 않는다. 나머지95고정인물/200특성/88무학/552서사의 일괄 적용·지역/CCG/AI/배포는 이번 범위가 아니다. P1.5 종합 검수의 NOT RUN을 A~E 전체의 선행 관문으로 바꾸지 않는다.

### P2.1 통합 이후

B→C→D→E의 최소 플레이 연결을 구현했다. 다음 핵심 개발은 **P2.2 Martial Arts Card Combat System**이며 기존 P2.2A~F 순서·선행 조건을 유지한다. 상세 입양/가족 갈등·복합 혼인 규율·고급 동행 파티/교육·상세 노화/경지 수명·장편 연애/가족 콘텐츠와 종합 세대 성능·사용자30분/실기기 검수는 미완료 목표로 보존한다. Q03/Q05를 이번 구현값으로 확정하지 않는다.

## P2.2A~F 최소 통합 결과

A 공통 카드 공방 → B 습득/해금/도감 → C 편성/연계 → D 독립 의도/해결 → E 실제 부상/기존 생애 → F 제한 창안/전승을 연결했다. 범위와 수치는 담당 정본/IMPLEMENTATION_STATUS를 따른다. 다음 핵심 개발은 **P2.3 Character & Fate**다. Alpha40무공과 기존 콘텐츠/품질 목표, 미개방6/전체88·176·다인/전체장비·조직/상세수명·종합 밸런스·사용자30분/실기기/종합 세대 검수는 보존한다.


## UI/UX V3 우선순위 (2026-11-29)

최신 사용자 요청에 따라 **UI/UX V3 → P2.3 Integrated Character & Fate → P2.4 World Dynamics** 순서다. V3는 기존 기능의 실제 가치를 연결하는 UI 개발이며 천명·희귀 시작·확장특성/난이도/철인·조직/경제의 선행 구현이 아니다. 이후 단계의 선행 구조는 화면/공개 projection 계약에 확보하며 현재 없는 데이터/활성 메뉴는 만들지 않는다. 기존 P1 미완료 목표·Alpha~Beta 종합 검수·별도 배포 승인은 유지한다.
