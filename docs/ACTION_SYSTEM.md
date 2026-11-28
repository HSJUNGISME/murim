# ACTION SYSTEM v1.1

플레이어와 NPC의 공통 행동 계약을 정의한다. 실제 [actions.ts](../src/engine/actions.ts)의 definitions/quote/performAction과 [game.ts](../src/engine/game.ts)의 dispatch를 기준으로 한다. 공통 처리와 제한된 자율 실행은 IMPLEMENTED, 전체 범용 도메인·자유 입력 확장은 PARTIAL이다.

## 명령 경로

1. command ID·expectedRevision·행위자를 확인하고 상태 복사본을 만든다.
2. 정의에서 대상 종류 person/hub/here/art/event와 시간·비용을 얻는다.
3. quote로 생존·HP·행동 중 상태·장소·권한·소유 자산·기한·전수 조건을 검사한다. 화면 후보는 실행 때 재검사한다.
4. 확실한 행동은 직접 처리하고 불확실한 대항만 seeded RNG로 판정한다. 판정의 기준은 [TRPG_RULEBOOK](TRPG_RULEBOOK.md)이다.
5. 자산·상태·기억·원인 사실·전달 예약을 반영하고 단일 스케줄러로 시간을 진행한다.
6. 최종 StateSchema를 검증한 뒤 revision 및 processed command ID와 함께 commit한다. 불가능/중복/오래된 명령은 원본과 RNG를 보존한다.

정의·조건·판정·효과·서술의 책임은 분리하지만 모든 행동을 JSON 조합만으로 새로 만드는 DSL은 아니다. 복잡한 도메인 연산은 TypeScript에 남는다. 표현 원고는 action_text/action_outcomes와 사건 JSON을 사용하고 일부 문장은 엔진에 남는다. 임의 eval이나 실행 문자열을 받지 않는다.

## 실제 등록 범위

| 범위 | 행동 | 수량 |
|---|---|---:|
| 공통 인물 | talk, gift, buy, aid, persuade, deceive, threaten, hostile, spar, decline_aid | 10 |
| 생활·공간 | work, rest, explore, wait, travel | 5 |
| 무학 | learn, train, breakthrough | 3 |
| 플레이어 사건 연결 | story, trial, help, decline, care, ask_help | 6 |
| 캠페인 선택 | campaign | 1 |

**현재 등록 정의 25개 = 공통 18 + 기존 사건 래퍼 6 + 캠페인 선택 1**이다. P1.4A 이전에는24개였다. resume/cancel/settings는 추가 dispatch 제어 명령 3개이며 독립 게임 행동/서사 수에 더하지 않는다. 기존 문서의 공통 17종은 decline_aid를 누락한 집계였으므로 정정한다. NPC Utility 후보는 공통 중 decline_aid를 제외한 17종이다. 사건 래퍼는 플레이어에게 전달된 특정 사건용이며 모든 NPC가 이 여섯 사건 선택을 할 수 있다는 뜻은 아니다.

## 비용·대상·의사

인물 행동은 살아 있고 같은 거점에 있으며 이동 중이 아닌 상대만 대상으로 한다. 직접 선물은 소지 약초 한 묶음을 15분에 이전한다. 구매는 30분·50회계단위이며 실제 재고·거래 상대의 의사를 재검사한다. 상대의 신뢰가 낮아 대화·거래·전수를 거절하면 만남에 쓴 시간은 들 수 있지만 거절 거래 대금은 지급하지 않는다. 도움 요청은 상대의 약초·목표·관계에 따른 수락/판정/거절을 사용한다. NPC가 플레이어에게 부탁하면 서신이 실제 도착한 후 플레이어의 선택을 기다린다.

생업/휴식/탐색/대기는 1일, 휴식은 100회계단위다. 탐색은 성도에서 지원한다. 이동은 routes의 실제 경로·일수·요금을 사용한다. 전수는 실제 전수자와 같은 장소에서 1일이 든다. 수련은 배운 무공의 1/7/30/90일을 선택한다. NPC 자동 수련은 1일이다. 메뉴를 읽거나 후보를 펼치면 비용·시간이 들지 않는다.

적대 행동은 실제 부상·사망과 후속 사건 자격을 바꾸며 핵심 인물도 예외가 없다. 비무는 비살상이다. 사회적 결과는 각자의 인지·신뢰·의사로 처리하고 전역 도덕 점수나 강제 결말로 평가하지 않는다. 효과가 생긴 직접 경험과 원격 정보 수신 시점은 분리한다.

## 장기 행동과 NPC 완료

플레이어 수련은 중요 연락 수신 시 설정에 따라 중단하고 남은 분을 activity에 보존한다. 중단 상태에서는 재개/종료를 먼저 선택한다. 일반 사건의 요청이 열렸다는 이유만으로 모든 자유 행동을 잠그는 activeScene 모델은 없다. 장면 잠금은 [Q04](DECISION_LOG.md#추가-결정이-필요한-사항)의 DRAFT다.

NPC는 같은 quote로 후보를 만들고 비용을 예약하며 완료 시 같은 performAction을 scheduled/prepaid 문맥으로 실행한다. 중복 시간 진행/비용을 막고 변한 대상·재고·생존·경로를 검사한다. 정책과 간격은 [NPC_AUTONOMY](NPC_AUTONOMY.md), 전역 처리 순서는 [WORLD_SIMULATION](WORLD_SIMULATION.md)를 따른다.

## 확장 목표 — PLANNED / DEFERRED

동행·협상·복합 치료·일반 서신 작성·복수 물품 거래·독립 탈출/보호·조직 권한·상세 전투는 기존 목표로 남긴다. 서신은 현재 사건 기반으로만 발송하며 자유 편지 기능을 제공하지 않는다. P2의 상세 모델에 맞춘 조건·비용·결과를 정의한 뒤 등록해야 한다. 자연어 의도 해석은 P3이며 등록 행동과 검증된 인물 ID 밖의 임의 효과를 생성할 수 없다. 구현 전에는 실제 가능한 조작으로 노출하지 않는다.

E01/E04/E05/E08과 공통 행위자 비용·판정·효과, S01/S02 일정 복원은 자동 회귀 PASS다. 모든 목표 행동의 완료나 모든 특성의 전용 판정을 검증한 것은 아니다.

## P1.4A 캠페인 명령

새 등록 `campaign`은 기존 event 대상의 선택 ID를 받는다. 현재 정의25개=공통18+기존 사건6+캠페인1, dispatch 제어3은 별도다. NPC의 Utility 후보17종은 유지한다. campaignOffer/performCampaign도 공통 quote/performAction/최종검증 경로를 거친다. 중재는 기존 persuade를 완료 문맥으로 실행해 D20·의사·관계 효과를 재사용하고, 물량 지원은 gift, 담보와 독립 정산은 공통 transferAsset을 쓴다. 비용/시간은 한 번만 적용한다.

성도·현재 화자·증언·재고·기한·중복 접근은 제출 때 재검사한다. 불가능한 명령은 원본/RNG 불변이고, 적법한 부탁의 거절은 시간과 실제 경험을 남긴다. 확정적 관찰/지원/담보에 주사위를 강요하지 않는다. 상세는 CAMPAIGN_SYSTEM/SCENE_SYSTEM을 따른다. 기존 once_pair 결함과 전체 성장/사망 정책 결정은 이 기능 추가로 해결되었다고 간주하지 않는다.

## P1.4B 맥락 대화

공통 talk의60분과 NPC 사용을 유지하고 전용 사건 외의 고정 반복 문구를 [DIALOGUE_SYSTEM](DIALOGUE_SYSTEM.md)의 세션으로 대체한다. `dialogue`는 플레이어의 응답 명령이며 조회·목록 복귀·종료와 실제 청취/응답의 비용을 구분한다. 판정 접근은 기존 persuade/deceive/threaten 처리기를 재사용하며 중복 판정을 영수증으로 제한한다. 전수/비무/거래 기회는 quote 후 별도 실제 명령이다. dialogue는 NPC 자율 후보에 무조건 추가하지 않는다. NPC talk는 같은 최초 인사 보상·현재 상태·기억 규칙을 쓰되 플레이어 세션을 소유하지 않는다.

## P1.4C 상황·목표 명령

현재29등록 = 공통18+기존 사건6+campaign/dialogue/encounter/goal/scene 각1이다. NPC 후보17과 resume/cancel/settings 제어3은 유지한다. 위 P1.4A의25개·P1.4B의26개는 당시 기준이다.

encounter는 과제의 목적/준비/접근/보류/거절/이탈/후속을 quote→실제 자원·판정·효과→기존 advance→commit으로 처리한다. scene은 실제로 아는 fact의 읽음/하루 보류를 정리하는0분 명령이다. goal은 구현된 개인 목표의 설정/변경/포기0분 명령이며 시간/RNG·강제 보상을 추가하지 않는다. 단순 메뉴 조회는 어떤 명령도 실행하지 않는다.

새 협상/정면 대항은 기존 persuade/hostile과 비용·독립 의사·경지 gate를 재사용한다. 확정 지원은 비용 이전, 도움 요청은 현장 인물의 동의·HP/피로/일정·재료를 검사한다. 판정 실패·상대의 자발적 거절·처음부터 불가능한 명령을 구분한다. 직접 돌봄과 보조 판정은 원래 d20+A+S/DC 분류를 사용하며 성장 수치를 바꾸지 않는다. 자세한 준비/반복/효과/독립 만료는 SCENE_SYSTEM을 따른다.

## P2.1A 생애 조건

공통 quote에서 플레이어/NPC의 실제 나이를 확인한다. 생애 단계는 직업/목표/도덕을 강제하지 않는다. 현재 연령 gate·추정 출생/나이 계산은 CHARACTER_SYSTEM/DATA_SCHEMA가 정본이며 조건 미충족은 시간/RNG/비용 이전에 거절한다. 생일은 기존 scheduler의 경계로 처리하고 같은 분의 기존 만료 처리를 먼저 유지한다. 독립 시간 루프를 추가하지 않는다.

## P2.1B~E 생애 행동 연결 (2026-11-28)

공통 quote/performAction에 social과 grow/visit을 연결했다. social의26개 하위 동사는 은원6·교류/제안13·가족6·상속1이며 실행 불가능한 것은 조건/사유를 반환한다. 후계자 기본 actor는 현재 playerCharacterId이고 명시적인 actorId='player'는 최초 인물을 뜻한다. grow는 실제 scheduler의1년/다음6·13·18세까지 진행하며 별도 성장 세계를 만들지 않는다. visit은 실제 원격 NPC 위치 대신 마지막 확인 거처로 이동한다. travel의 보호 아동 동행은 실제 보호/인지·동일 장소/생존·연령으로 제한하며 성인 배우자를 자동 이동시키지 않는다. 전체 성인 여행 파티/고급 동행은 미구현이다. 동의/가족/상속 조건의 정본은 CHARACTER_SYSTEM과 DATA_SCHEMA를 따른다.
