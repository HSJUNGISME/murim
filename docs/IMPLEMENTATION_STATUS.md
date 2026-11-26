# IMPLEMENTATION STATUS v1.1

기준일 **2026-11-27**, 감사 대상 코드 `2c311f0f6342996aaf433259edc159111786d0b0`. 문서 v1.1, package0.1.0, 저장 schema/content v2, UI/UX V2를 구분한다. 이전 단계별 작업·오류·검수 기록은 [감사 전 현황](archive/IMPLEMENTATION_STATUS_before_v1.1.md)에 원문 보존한다. 아래 이번 직접 실행 결과를 과거 기록과 혼용하지 않는다.

## 이번 작업 계획·완료 범위

최초33개 결정과 후속 확정 사항, 전체 소스·콘텐츠·저장·테스트·Git 이력을 대조한다. 현재 계약과 목표를 분리하고 기존20문서 개정, 신규4문서, 초기 이력 보존,13단계 로드맵을 완성한다. 코드/데이터/UI/테스트/lockfile을 변경하지 않은 채 네 검증 명령을 실행하고 문서 diff·민감정보를 점검한다. 승인된 개인 저장소 main에 정상 commit/push 후 원격 hash를 대조한다. 이 계획은 감사 시작 시 기존 현황에 기록했으며 이 절에서 결과와 함께 정리한다.

문서 통합은 IMPLEMENTED다. 게임 단계 전체를 완료로 승격하지 않는다. 사용자 확정과 개발 가안, 구현 상태5종과 검증 상태4종의 정의는 [PROJECT_SPEC](PROJECT_SPEC.md), 판단 기준은 [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md)를 따른다.

## 구현 상태

| 영역 | 구현 | 실제 범위 / 미충족 |
|---|---|---|
| 명령·RNG·D20·시간 | IMPLEMENTED | 현재 명령의 검증·복사·판정·효과·상태 commit, 정수 분·seed 재현 |
| 사건·배역·배송 | PARTIAL | 2개 해석기와 공통 구성요소, 다중 배역·효과 원장·연쇄. once_pair와 완전 통합 저작 규격 미완성 |
| 범용 행동 | PARTIAL | 공통18+플레이어 사건6. NPC는 공통17후보 사용. 모든 장기 목표 행동/상세 판정의 구현은 아님 |
| 인물 자율 활동 | PARTIAL | 20명 일정·상태·제한 Utility·기억·지식·4자동 원고. 목표 문자열·일부 가치 반영, 전체 생애 아님 |
| 서사·콘텐츠 | PARTIAL | 현재14편, 최초30개 사건/규칙 및 고정 인물별 깊이 목표 미충족 |
| 성장·전투 | PARTIAL | 4무공·수련일·이류까지·간략 비무/적대. XP·지도·재시도/상처 목표와 차이 |
| UI/저장 | PARTIAL | Pretendard V2·3열/모바일·SVG 지도·IDB·파일·v1/v2. 전체 접근성·저장 장애 검수 미완료 |
| 생애·가족·희귀 운명·조직·다지역 | DEFERRED | P2.1~Alpha. 목표 유지, 현재 실동작처럼 노출하지 않음 |
| 독립 범용 서술기 / AI GM | PLANNED / DEFERRED | 사실·공개 projection 원칙 일부 적용, 문장 일부 TS에 남음 / AI는 P3 |

현재 **P1.3 기반을 포함한 부분 시제품**이다. P1.0~P1.3은 각각 PARTIAL이며 자동 검사 통과를 전체 완료로 보지 않는다. 다음 개발 순서는 P1.4 Content & Narrative, P1.5 Playtest & Polish다. 기존 결함 수정과 Q01~06 결정은 이 단계들의 선행 정리 과제다.

## 실제 수량

| 집계 축 | 수량·구분 |
|---|---|
| 상세 NPC | 고정5 + 가변15 =20. 별도 플레이어1. 가변은 당가4·청성4·성도 직업인4·이웃3 |
| 특성 | 등록15종·가변 인물 각1개. 고정/플레이어 현재 traits 빈 배열 |
| 시작 / 공간 / 무공 | 2시작 / 사천3거점·2경로 /4무공. 최초12무공 데이터 목표 미충족 |
| 사용자 서사 | 기존10 + 자동4 =14편. 당소연5 + 입문1 + 비무1 + 수동 성도 사연3 + 자동 갈등4 |
| 레거시 events.json | 24정의 = 직접 상호작용10 + 일상 대화5 + 내부 처리9 |
| 범용 다중 역할 원고 | correspondence.json 7 = 수동3 + 자동4 |
| 등록 정의 합계 | 31. 14편과 다른 축이므로 더하거나30편 완료로 환산하지 않음 |
| 공통 행동 / NPC 후보 | 공통18 + 사건 래퍼6 =24정의. 제어 명령3 별도 / NPC후보17 |
| 장기 표본 완료 행동 | 13종: aid/breakthrough/deceive/gift/learn/persuade/rest/spar/talk/train/travel/wait/work |

시작 원고2, content.events 제목/본문7, 응답4, 판정분기·회신·재회 변형은 독립 서사에 추가하지 않는다. [CONTENT_GUIDELINES](CONTENT_GUIDELINES.md)의 기준과 [PROTOTYPE_CONTENT](PROTOTYPE_CONTENT.md)의 원래30목표 대응표를 사용한다. 신규 콘텐츠를 제작한 감사가 아니다.

## 설계·구현 불일치와 추가 결정

| 항목 | 확인한 사실 | 처리 |
|---|---|---|
| AUD-01 / once_pair | enum은 허용하나 template+role 기반 eligibility가 실행자 쌍을 구분하지 않음. 현재24정의는 이 정책을 사용하지 않음 | 해당 요구 FAIL, W11 전체 PARTIAL. 코드/테스트 변경 없이 기록 |
| 사건 일반화 | 레거시24와 다중 역할7의 해석기 병존, 당소연 도메인 처리 일부 존재 | EVENT_DESIGN에 PARTIAL 경계 명시 |
| 데이터 예시 | 초기 WorldState.characters/playerCharacterId·Goal[]·Relation6축과 실제 player/npcs·문자열 목표·신뢰1축이 다름 | DATA_SCHEMA 현재/목표 분리. 예시에 맞추려 코드 변경하지 않음 |
| 저장 store | 초기 slots/saves/backups/archives 예시와 달리 실제 saves/backups만 존재 | 실제 IDB version1·봉투v2/이관을 정정 |
| AUD-02 / 성장 | 누적 수련일, 토납7일 maxQi+1. XP/지도+2/7일+새준비 돌파 재시도 gate 없음 | 원래 목표 보존, Q05 DRAFT, E09 PARTIAL |
| 사망·전술 | 적대 HP0 즉시 사망 vs 초기 HP0 행동불능 후 별도 사망 목표. 전체 effectiveRealm/도주 없음 | Q03 DRAFT, 핵심 NPC 보호 배제 원칙 유지 |
| 장면 | 중단 수련 잠금만 명확, 일반 사건 진행 중 자유 행동 전면 잠금 없음 | 최신 샌드박스 철학과 세부 잠금 관계 Q04 DRAFT |
| 생성·생애 | 나이 고정 저장, 가변 성인·이름 조합·거점별 이력. 연령별 생애 생성·노화·혈연 없음 | 장기 목표를 P2에 보존. 가변 이웃을 가족으로 표기하지 않음 |
| 성격·목표·Hook | 일부 가치/축·키워드 목표 점수. loss는 특정 지인이 아닌 인지한 타인 사망, exile 전용 원고 없음 | NPC_AUTONOMY에 경계, 가중치·간격은 Q02 DRAFT |
| 세계 | 사천3거점·고정 임금/가격·소속 문자열. 타지역 기초 state·조직재정·LOD 없음 | WORLD_BIBLE/WORLD_SIMULATION에서 목표와 구분 |
| 서술 | JSON 원고와 TypeScript 문장 병존, Fact가 text 포함 | 독립 서술기 전체는 PARTIAL/PLANNED |
| AUD-03 / 플레이 | 브라우저3경로는 짧은 자동 검수. 최초5분 측정·최소30분 사용자 세션 없음 | NOT RUN, PLAYTEST_PROTOCOL 신설 |
| AUD-04 / 수량 | 원래 사건/규칙30개와 현재14편/31정의 단위 차이 | 목표를 낮추지 않고 Q01의 콘텐츠 편성으로 남김 |

AUD-01 추가 probe: Vite SSR로 현재 모듈을 읽고 **메모리에서만** talk_han_seok의 repeat를 once_pair로 설정한다. 같은 고정 역할 han_seok에 actorId resident_12, 이어 resident_13으로 triggerEvent('talk', …)를 실행했다. 첫 실행 true, 두 번째 false였다. 파일을 수정하거나 새 테스트를 등록하지 않았다. probe용 Vite WebSocket 포트는 샌드박스 EPERM 로그가 있었지만 위 엔진 반환값은 얻었다. 전체 UI 오류로 취급하지 않는다.

최초33결정은 C01~33으로 보존했다. 제품 표현 C03→V11-01, Alpha AI 시점→V11-03(P3), 옛 UI→V11-04, 승인된 개인 Git 운영→V11-05로 대체 연결했다. 장기 자유 입력·하이브리드GM·계승·조건부 역사 등은 폐기하지 않았다. 확정되지 않은 Q01~06을 임의 채택하지 않는다.

## 이번 직접 실행 검증 — 2026-11-27

환경: macOS/Darwin arm64, Node24.22.3, React19.3.1, TypeScript5.9.3, Vite7.3.8, Vitest4.1.12, Zod4.6.7, Playwright1.65.1 Chromium headless. 설치된 로컬 환경과 lockfile을 확인했으며 의존성을 변경하지 않았다. 임시 Node 실행 경로를 PATH에 추가했고 Playwright 브라우저 경로를 지정했다. 브라우저/로컬 서버는 승인된 sandbox 외 실행 권한을 사용했다.

| 명령 | 실제 결과 |
|---|---|
| `npm run typecheck` | PASS, exit0 |
| `npm run test` | PASS, 5파일99/99, 전체9.97초 |
| `npm run build` | PASS, exit0,148모듈, Vite901ms. 기존 Zod PURE 주석 관련 Rollup 경고2건 |
| `npm run test:e2e` | PASS, Chromium19/19,12.8초 |

위는 이번 실행이다. 보관된 종전 P1.3 문서의99/99(8.99초), 빌드850ms,19/19(12.3초) 및 P1.2의82/82·16/16은 과거 문서 기록으로만 인용한다. 새 검증으로 게임 오류를 수정하거나 테스트 기대값을 낮추지 않았다. 기존 테스트가 못 잡는 AUD-01을 별도 FAIL로 남긴다.

### 검수 ID별 범위

PASS는 아래 명시한 실제 자동 범위, PARTIAL은 기존 기준 중 미충족/증거 부족, NOT RUN은 해당 검사 미실행이다. 구현 상태는 앞 표와 별개다.

| ID | 검증 | 근거와 제한 |
|---|---|---|
| E01 | PASS | engine/causality/generalization/autonomy: 동일 seed·명령·일정/저장 재생, 후보 정렬·조회 무효과 |
| E02 | PASS | engine: margin5,4,0,-1,-3,-4,-7,-8 전체 경계 |
| E03 | PARTIAL | engine/actions:50/30/10/0%·3단계 gate PASS. 상세 effectiveRealm 예외·독립 도주 미구현 |
| E04 | PASS | actions/causality: 사망·원격·자원·자기대상·일정 등 불가능 행동의 원본/RNG 불변 |
| E05 | PASS | 중복 command·revision·효과 원장·완료 배송·일정 재처리 회귀 |
| E06 | PARTIAL | ID·op·후속·배역·일정·원고 등 현재 스키마 사례 PASS. 목표 전체 registry 미구현 |
| E07 | PARTIAL | 범위·기록·참조·무공·일정 사례 PASS. 부모 순환 등 목표 모델 없음 |
| E08 | PASS | 구매·직접 전달·배송·반환·NPC 경쟁 재고/예약금의 보존 |
| E09 | PARTIAL | 전수·수련·돌파의 현재 실행/조건 경로. 초기 XP/지도/재시도 목표와 상세 실패 검수 미충족 |
| E10 | PARTIAL | 두 시작의 나이·소속·재산·초기 이력. 가족/확장 과거 entity 목표 미충족 |
| W01 | PARTIAL |7일 일괄/일별 수련의 시간·무공·NPC·요청·clock 일치 PASS. 명령 분할의 facts 전체 동일성/모든 경로는 미검증 |
| W02 | PASS | 실제 연락 수신 중단·남은 기간·반복 재개 |
| W03 | PARTIAL | 옵션 off 장기 수련 중 사망 해당 분 종료 PASS. 모든 위험/상태·행동 조합은 미검증 |
| W04 | PASS | 도움 방치·자력 구매·진로와 독립 NPC 자원/목표 결정 |
| W05 | PASS | 배송·배역·예약 대상 사망/이동·출발지 변경·여행 중 제외 |
| W06 | PARTIAL | 미인지 NPC의 기억·신뢰·지식 불변 PASS. 조직 정보/평가 모델 없음 |
| W07 | PASS | 발송/수신 시점·지식·부고 cause 참조·수신 전 비노출 |
| W08 | PASS | 방향성 신뢰와 역방향 자동 복사 방지 |
| W09 | PASS | 동일 초기 상태의 지원/방치로 실제 직업·목표·소속·위치·기억 차이, 의술·제3자·지연·거절 등 |
| W10 | PASS | ID·기억 유지 재회, 사망자 직접 재등장 거부 |
| W11 | PARTIAL | 필수 조건·다중 역할·seed·가중/no_event·cooldown 회귀 PASS. AUD-01 once_pair FAIL |
| W12 | PASS | 사천 인접 경로 이동, 비인접/미지원 이동 거절 |
| W13 | PASS |5seed×30/360/1800일, 동일 스케줄러·정합성·집계. 다세대/100년 검증 아님 |
| W14 | PARTIAL | 거절/만료 뒤 생업 지속 PASS. 입문 탈락·비무 패배 후 전 경로 연속성 수동 검수 부족 |
| S01 | PASS | v1·이전v2·현v2의 사건·배송·자율 일정 왕복, 브라우저 새로고침 |
| S02 | PASS | 정상 export/import, 불량·미래 버전·10MB초과 거부와 기존 저장 보존 회귀 |
| S03 | NOT RUN | 저장 실패 주입·트랜잭션 복구 전체 시나리오 미실행. 일반 백업 코드 존재와 구분 |
| S04 | PASS | 두 Chromium 탭의 revision 충돌과 덮어쓰기 방지 |
| U01 | PARTIAL | 두 생성 진입·첫 선택 자동 PASS. 첫5분 이해도/시간 측정 사용자 검수 NOT RUN |
| U02 | PASS | 기존 시작·교류·수련·요청·치료·의뢰·기록·저장과 P1.3의3자동 경로 |
| U03 | PARTIAL | 요청·미도착 답신·원격 사적 기억·비공개 NPC 수치·부고 회귀 PASS. 모든 문장/미래 모델 감사 아님 |
| U04 | PARTIAL |4지정 viewport의 Chromium 현재/지도 overflow PASS. 전 선택 가림·실기기 Safari 미검증 |
| U05 | PARTIAL | 일부 Enter/Space/Escape·포커스·글자·서체 PASS. 스크린리더·200%·전 화면 명암/키보드 NOT RUN |
| U06 | PASS | 검사한 주요 흐름에서 외부 요청/브라우저 예외0, 로컬 폰트 로드. 핵심 AI/API 의존 없음 |
| U07 | PARTIAL | 현 UI 미지원 시작/AI/계승 미노출 코드 확인. 모든 조합의 사용자 오해 여부 미검증 |
| U08 | PASS | 네 명령 성공 및 Chromium 실제 동작. 다른 ID의 미충족을 면제하지 않음 |

근거 파일: [engine.test](../tests/engine.test.ts), [causality.test](../tests/causality.test.ts), [generalization.test](../tests/generalization.test.ts), [actions.test](../tests/actions.test.ts), [autonomy.test](../tests/autonomy.test.ts), [game.e2e](../tests/game.e2e.ts), [autonomy.e2e](../tests/autonomy.e2e.ts). S02에는 importFile 크기 검사를 포함한다.

| 자율 검수 ID | 이번 검증 | 실제 범위 |
|---|---|---|
| A13-01 | PASS |20명·15특성·초기 조건·이름/ID·기억·일정 왕복 |
| A13-02 | PASS | 같은 상태에서 성격·가치·목표를 바꾼 수련/대화 선택 차이. 전체 성격 공간 아님 |
| A13-03 | PASS |30일 미개입 자산·무공·방향 관계·완료된 독립 서신 |
| A13-04 | PASS | 여행 중 배역 제외·출발지/대상 변화·사망·재고 경쟁·단일 환불 |
| A13-05 | PASS | 원격/미도착 비노출·직접 인지한 사망의 생존자 후속·부고 전달 |
| A13-06 | PASS | 동일30일 명령 재현·조회 무효과·일정 중복 방지·v1/v2보충과 RNG보존 |
| A13-07 | PASS |5seed×3기점. 아래 집계와 실행 방식 참조 |
| A13-08 | PASS | 아래3브라우저 경로. 실제30분 사용자 세션을 의미하지 않음 |
| A13-09 | PASS | NPC 부탁 수신 후 수락/거절 전 플레이어 자산 불변 |
| A13-10 | PASS | 설정 off 수련 중 사망 해당 분 종료 fixture |
| AUD-01 | FAIL | once_pair 범위 probe. 기존 자동 테스트99개는 이 사례를 포함하지 않음 |
| AUD-02 | PARTIAL | 성장 차이 문서화, 규칙 결정·수정·목표 검증은 미수행 |
| AUD-03 | NOT RUN | 첫5분 측정/최소30분 사용자 세션 없음 |
| AUD-04 | PASS | 현재 정의·원고 수량/최초30목표를 분리해 전수 대조. 목표 달성 자체의 PASS 아님 |

### 장기 정합성

seed 문자열0~4의 같은 State를 각각30일→360일→1800일로 advance했다. **15검증 기점, 이번 스케줄러·검사9267ms**다. 날짜는 게임력1년360일이다. 기존 [집계 JSON](validation/p1.3-simulation.json)은 과거8460ms 원본을 보존했고 이번 재실행의 결정/사실/자원 집계는 일치했다. 성능은 단일 환경 표본이며 속도 보증이 아니다.

| 경과 | 자율 결정 수(시드별 범위) | 사실 수 | 상세 NPC / 생존자 |
|---|---:|---:|---:|
|30일|85~90|75~83|20 /20|
|360일|1100~1118|684~756|20 /20|
|1800일|5542~5601|3323~3626|20 /20|

각 기점의 StateSchema·미래 일정·비음수 자산/내공 검사가 PASS다. 표본 완료 행동13종, 탐색/구매/위협/적대는 이 표본의 완료 집계에 없다. 기본 표본은 모두 생존하므로 자연 사망·조직 붕괴·세대 교체가 검증됐다고 하지 않는다. command 복제·직렬화를5년간 매일 수행한 테스트가 아니라 같은 엔진 advance이며 별도30일 dispatch 재현/저장 회귀와 구분한다. 당소연 자력 구매 두 정확 자산 fixture는 경쟁 NPC 일정을 멈추고, 재고 경쟁은 별도 시나리오로 검증한다.

### 실제 브라우저 자동 경로와 플레이 한계

1. 성도에서30일 미개입 후 실제 자산·일정·인연·독립 사건을 확인. [기존 화면](screenshots/p1.3/01-thirty-days.png)
2. 기초토납 전수→연락 중단 off→30일 수련→저장/새로고침/이어하기→당가 이동. [기존 화면](screenshots/p1.3/02-training-news.png)
3. 낮은 HP 당소연·플레이어 realm3을 넣은 **가져오기 전투 fixture**→적대 충돌→10일 경과→생존자 후속 서신. realm3은 schema 허용값이며 자연 성장0~2 범위 밖의 검수 설정이다. [기존 화면](screenshots/p1.3/03-survivors.png)

이번에 세 경로를 재실행했다. 기존 P1.2의 [10화면](screenshots/p1.2/)·폰트·모바일·키보드·저장·당소연 회귀도 포함한다. 시험이 새로 생성한 추적 PNG/JSON은 실행 전 원본으로 복원했다. 현재 커밋에 새 UI 산출물을 섞지 않는다.

이전 개발에서 발송/수신 일지 중복·원고 집중·포커스·빈 무공 선택란을 고친 기록은 보관본에 있다. 이번 감사에서는 수정하지 않았다. 현재 남은 경험상 위험은 네 자동 원고의 반복, 가변 인물 말투/갈등 다양성, 사건 종료 뒤 동기 부족이며 **30분 사용자 경험의 확정 발견 결과가 아닌 코드/원고 검토 과제**다. Safari·스크린리더·200%/명암 감사·저장 장애·30분 재미 검수는 NOT RUN이다.

## 문서·이력·변경 범위 검수

기존20문서를 개정하고 NPC_AUTONOMY/CONTENT_GUIDELINES/PLAYTEST_PROTOCOL/CHANGELOG 4문서를 신설했다. 이전 명세·로드맵·현황3스냅샷은 Git 기준 원문으로 보존했다. 최초 prompts/01_INITIAL_DEVELOPMENT.md를 수정하지 않았다. 최초33결정의 원래 항목/결정과 기존 검수 E/W/S/U/A13의 행·기한·수량 기준을 유지한다. 불명확한 날짜/단계별 commit을 만들지 않았다.

검증이 갱신하는 산출물을 포함한 추적 비Markdown57파일의 감사 전후 SHA-256을 대조한다. 게임·UI·데이터·저장·테스트·설정·lockfile·폰트 고지의 내용이 같아야 한다. Git diff와 문서 상대 링크, 보관본 원문,33결정·검수 기준 보존 검사 결과를 최종 점검에서 아래에 기록한다.

## Git 운영과 후속 작업

개인 Public [HSJUNGISME/murim](https://github.com/HSJUNGISME/murim), main을 유지한다. 프로젝트 전용 HTTPS OAuth CLI와 repository-local noreply 작성자 설정을 사용한다. 회사 인증·SSH·다른 remote·global 설정을 변경하지 않는다. push 전 현재 후보와 도달 가능한 과거 Git 객체를 검사하고 민감정보 발견 시 중단한다. 별도 프로젝트 LICENSE를 추가하지 않고 Pretendard OFL을 유지한다. force push·이력 삭제·원격 공개/권한 변경·웹게임 배포는 수행하지 않는다.

다음 구현에서는 Q01~06의 필요 결정을 바탕으로 once_pair·성장/사망 계약 불일치, 고유 인물 서사와 창발적 후속의 연속성·반복을 보완한다. 이후 PLAYTEST_PROTOCOL의 실제 사용자 세션과 S03/U05 등 남은 검수를 수행한다. 이번 감사에서 신규 게임 기능은 구현하지 않는다. 최종 commit hash와 로컬/원격 일치는 완료 보고에 기록한다.

## 문서 최종 점검 결과

- PASS: 기존20문서 개정·신규4문서·원문 스냅샷3개, 총27개 Markdown 변경 후보. 현재 문서24개의 상대 링크·절 앵커를 검사했다.
- PASS: 최초33결정의 원래 셀 문구, 기존 E/W/S/U/A13 검수46행, 최초 프롬프트 내용,3보관본의 Git 원문 바이트를 보존했다.
- PASS: 비Markdown 추적57파일의 SHA-256이 감사 시작과 모두 일치한다. 게임 기능·UI·데이터·저장 스키마·테스트·폰트·lockfile의 변경이 없다.
- PASS: 공개 후보85파일 및 과거 Git의78blob/1commit을 토큰·키·인증 리터럴·인증 URL·회사명·개인 경로/이메일 패턴으로 검사했다. 민감정보 후보0건이며 기존 폰트 저작권 고지와 GitHub noreply 작성자 메타데이터는 유지한다. 패턴 검사이며 비밀 부재의 수학적 보증은 아니다.
- PASS: 프로젝트 전용 CLI의 계정 HSJUNGISME, 대상 소유자 HSJUNGISME/murim·PUBLIC·main·ADMIN 권한을 API로 재확인했다. global Git 설정 해시는 기존 값과 일치한다. 샌드박스 안 GitHub 조회는 네트워크 오류였고 승인된 네트워크 실행에서 성공했다.

commit/push는 위 점검을 통과한 문서만 대상으로 하며 최종 원격 SHA 검증은 완료 보고에 남긴다. 웹게임 배포와 저장소 권한 변경은 수행하지 않는다.
