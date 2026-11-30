# DATA SCHEMA v1.1

## G2 Story Director · additive v2

State.story=null 기본값으로 이전 G1/v1/v2를 읽는다. 기존 세계/RNG/인물ID·현재 조작자·배경·가족/무학·기억·예약·진행 대화/공방/활동/캠페인을 초기화하지 않는다. 조회는 기존 상태에 장을 소급 생성하지 않는다. 새 UI 생성의 명시 초기화 또는 director:enter에서만 진입 Fact와 커서를 만든다.

저장 계약은 storySchema.ts: version1/chapter=sichuan_01/owner, enteredAt/anchor, phase(prologue/story/development/conclusion/aftermath), window0~6, entry Fact, choices(beat/choice/factId), optional conclusion Fact다. Combat/생애 종료는 기존 공방/생존 상태에서 투영한다. 현재 사건 결과·참가자 상태·관계·기한을 복제하지 않는다. 선택·결과 Fact의 실제 ID/소유/인지/시간과 커서/기간을 검사한다. 종료된 장의 재완료/재보상이나 지원되지 않는 다음 장을 생성하지 않는다.

수련 경계는 기존 activity.remaining/martial에 처리하지 않은 분을 보존한다. Story 판단 동안 재개는 거절하되 director 명령으로 판단을 마치고 다음 기간에 재개할 수 있다. 기존 일 단위 생업/휴식 activity와 철인/JSON/gzip/백업/충돌 계약은 유지한다. 상세 상태 전이는 STORY_ARCHITECTURE를 따른다.


## G1 additive v2 계약

schemaVersion/contentVersion2 유지. `potential.background`(ordinary/regressor/possessed/reincarnated), `backgroundApplied`를 추가한다. 새 생성에서만 공통 특성 지급·발견 Fact를 기록한다. 누락 필드는 old previous.kind/special을 배경으로 결정론적으로 대응하고 applied=true로 이관한다. 새 RNG 소비/특성 지급/기억 재생성 없음. `previous`, old special, resolved와 원래 Fact는 역사로 보존하나 실행하지 않는다. 구형 NPC character:memory 예약만 실제 선지급 fee를 돌려주고 취소한다.

`mortality.successions`, lives, playerCharacterId의 기존 검증/참조는 보존한다. 새 succeed 명령은 무효과 거절, 실제 현재 인물 사망/사망 저장 이관은 ended=true다. 이전 계승 인물의 자질/재산/기억·현재 시간/RNG/대화/공방/일정을 초기화하지 않는다. 최소 현금/약초 상속은 별도다. 아래 새 조작 대상 전환 설명은 DEPRECATED다.

기존 `activity {remaining,martial}`를 보존하고 optional action=work/rest를 추가한다. 이때 martial은 빈 문자열, remaining은 양의 온전한 일수다. 하루 단위 공통 행동을 마친 뒤 중요한 새 인지가 있으면 다음 날들을 저장한다. resume/cancel/중복 명령 검사와 기존 IDB 백업/JSON/gzip/철인 경계를 그대로 쓴다.

새 사연은 기존 episodes에, 화제/응답은 dialogue.receipts에, 장소 확인은 `visit_<id>` Fact/causeIds/해당 인물의 지식에 저장한다. Story Thread와 GM/이미지는 이 자료의 순수 projection이며 별도 세계/여정 원장은 없다. 새 practice 효과와 optional fatigueRelief는 typed 정수이며 JSON 실행식은 금지한다.

## P2.3 저장 계약 · additive v2 (2026-11-29)

schemaVersion2/contentVersion2와 기존 envelope/JSON/gzip을 유지한다. Character에 optional `potential`(내부 version1), State에 default `characterRules`를 추가한다. 규칙은 generation/fate/difficulty/saveMode/contextual이다. 원래 player/npcs·조작자/세계/RNG·life/family/social·wuxue/실제 숙련/부상·dialogue·일정을 계속 단일 원본으로 쓴다.

potential: provenance(generated/legacy_neutral), origin/upbringing, experiences(text/at/source/optional factId), preferences, aptitudes11분야, traits(id/active/acquiredAt/source), discoveries(id/factId/at), evidence, progress, changes(factId/at/text), identity(욕망/두려움/필요/모순의 typed 키), fate/special/specialKnown, previous(G1 이후 읽기 전용인 구형 기억/몸 적응 기록), resolved 영수증이다. traits/effect 정의는 character_traits.json의 enum/정수 데이터다. 임의 실행식은 없다. Definition.initial.potential은 생성 당시 스냅샷이며 실행 상태를 덮지 않는다.

누락 필드는 기존 생애를 보존하는 중립 적성3/범인/일반·보통/기존 판정 계약으로 이관한다. RNG·과거 보상·능력·특성·관계·자산·무공·일정 재추첨/재지급0이다. 구형 인물은 legacy_neutral로 보존하며 새 경험 기반 자질 생성은 새 세계/새 자녀에 적용한다. v1도 기존 사건 이관 뒤 같은 규칙을 쓴다. 발견은 실제 소유/특성 및 character_discovery Fact/시각/인물, 변화는 character_evolution Fact를 검사한다. 소수 수련은0~99, 생활 학습은0~699 정수로 이어지며 미습득 무공을 수련 진척으로 생성하지 않는다.

철인은 자동 저장/이어하기·파일 백업을 지원한다. UI와 저장 경계에서 수동 저장·진행 중 임의 가져오기/수동 불러오기, 같은 세계의 낮은 revision/모드 변경을 제한한다. 정상 진행 중 과거 백업 복원은 거절한다. 실제 현재 저장이 검증 불가능하거나 앱에서 저장 실패를 확인한 경우에만 명시적 장애 복구를 허용하며 좋은 백업을 손상된 현재 기록으로 덮지 않는다. 이는 로컬 조작/외부 치팅 방지가 아닌 자율 제한이다. 정상 모드의 원래 저장 계약은 유지한다.


## P2.2 무학 계약 — schema/content2 하위 호환 추가

`wuxue`/martialSchema.ts를 추가하며 누락 시 빈 기본값으로 이관한다. 기존 v1/v2/P2.1의 worldId/분/RNG·인물ID/제어·무학일수/내공·가족/기억/예약은 재생성하지 않는다. Character.martial 외 별도의 신체/무공 소유 원본은 없다.

| 필드 | 책임 |
|---|---|
| loadouts / techniqueUses / experience | 실제 ID별 편성·초식 운용 횟수·무공 운용/이해. 숙련 표시는 파생값 |
| combats | actors 영구ID·유형/장소/세계분/기한·거리/자세/압박·사전 committed/합별 판정·종료 Fact. HP/qi 복제 없음 |
| Combat.scene | 기존 사건 instance/step와 settled receipt. 원래 결과표 단일 정산, 간략 재처리/HP 중복0 |
| injuries | 실제 인물/원인 Fact·외상/내상/정도/발생·회복 시각·치료 여부. 사망 원장은 기존 mortality만 사용 |
| tools | 최소 수련 도구의 실제 소유자/지급자/시각. 전체 장비/경제나 자동 상속이 아님 |
| creations / teachings / research | created_고유ID·창안자/기반/원리/두 typed 초식·근거, 실제 전수/재전수 허락, 되짚기 cooldown |

기존12/24 ID를 보존하고 활성 초식은 declarative JSON/Zod로 검증한다. 창안 효과도 같은 bounded schema이며 코드/eval/실행 문자열이 없다. ID/참조·중복·소유/해금·편성·상태/시간·전승·기존 사건 연결을 검사한다. 새 인물에게 선대의 loadout/techniqueUses/experience/injury/creation ownership을 복사하지 않는다. 전투 저장/복원은 확정한 NPC 의도·내공/체력·RNG를 다시 생성하지 않는다. 기존 IndexedDB 원자성/백업과 JSON/gzip 검증은 동일하다.



## P2.1B~E 추가 계약 — schema/content2 유지

기존 v1/v2를 로드할 때 아래 필드의 기본값을 보충하되 과거 관계 보상·출생·사망·인물/재산/일정을 재생성하지 않는다. 이전 player ID는 첫 인물의 영구 ID이며 player/npcs가 유일한 신체 상태 원본이다. NPC20은 초기 수량이고 동적 child_*/guardian_*를 실제 참조 검증한다.

| 필드/모듈 | 현재 계약 |
|---|---|
| playerCharacterId / control.ts | 조작 인물 ID. 최초 player 또는 기존 NPC. 몸·자산을 교환하지 않음 |
| lives / controlSchema.ts | 계승한 인물 자신의 claims/goals/activity/seen/newsSummary/lastResult. 최초 인물의 해당 필드는 root에 영구 보존 |
| social / socialSchema.ts | sparse 방향 edge의 신뢰 외5축·types/sources, 인지 receipt, 의무 원장, 양자 proposal, 경계 합의·원고 재독 방지 |
| 신뢰 호환 셀 | NPC→최초 player는 relations[id], 나머지는 eventSystem.bonds[A>B]. 공통 relationship/getTrust/changeFeeling이 한 셀만 읽고 씀. 별도 trust 복제 필드 없음 |
| family / familySchema.ts | 실제 ID/근거/인지자의 links, 개별 자산을 유지한 households,270일 pregnancies, 기존 메시지에 연결한 notices, 월별 careRecords/nextCareAt |
| mortality / controlSchema.ts | 생일 검사 age cursor, 사망/원인·worldFacts/knownFacts, 현금/약초 배분/수령 receipt, 고유 from/to 계승 이력·반응 receipt·생애 종료 |
| Run.controllerId / Encounter.owner | 생성/참여 당시 조작 인물. 기존 누락은 player로 해석. 과거 예약 수신자·참여자를 현재 조작 인물로 치환하지 않음 |
| Character / Fact / seen | sex/education, deathCause 추가. seen.location은 직접 관찰/서신 발송지의 마지막 정보이며 현재 위치의 자동 추적이 아님 |

부모 최소18세·출생일/시간·혈연 순환·중복 혼인·실제 부모2인·가족/원장/열전/계승의 ID/Fact를 검사한다. 계승 기록은 첫 player부터 단일 chain이며 반복/순환/미적격 참조를 거부한다. 후계자의 원래 eventSystem 지식과 자기 기억에서 공개 문맥을 구성하고 root의 사적 claims를 복사하지 않는다. 새 제어 대상 전환은 G1에서 폐기했다. 구형 과거 서신은 원래 수신자 사망 규칙을 따른다.

IndexedDB 트랜잭션/백업/충돌 계약은 유지한다. 파일 내보내기는 compact JSON,1MB 초과는 지원 브라우저에서 gzip(.json.gz)이다. 가져오기는 기존 파일10MB 제한을 유지하고 gzip은 streaming 복원64MB 상한 후 동일 envelope/StateSchema로 검증한다. 손상/초과/참조 오류는 기존 저장을 변경하지 않는다. 이 상한 이상 세대 장기 저장/과도한 journal 성장은 후속 마일스톤 검수 대상이다.

이 문서는 데이터 계약의 기준이다. **현재 계약은 아래 TypeScript/Zod 및 저장 구현**이다. 문서 버전 v1.1, 제품 단계, 저장 버전은 서로 다르다. 목표 예시와 맞추기 위해 저장 파일을 변환하지 않는다. 구현·검증 상태 정의는 [PROJECT_SPEC](PROJECT_SPEC.md), 검증 결과는 [IMPLEMENTATION_STATUS](IMPLEMENTATION_STATUS.md)를 따른다.

## 현재 계약 — IMPLEMENTED

기준 소스: [game.ts](../src/engine/game.ts)의 `StateSchema`, `LegacyStateSchema`, `migrateState`, [characters.ts](../src/engine/characters.ts)의 `profileSchema`, [autonomySchema.ts](../src/engine/autonomySchema.ts), [events.ts](../src/engine/events.ts), [correspondence.ts](../src/engine/correspondence.ts), [저장 구현](../src/storage/save.ts). `State`는 `z.infer<typeof StateSchema>`다. 다음 표는 읽기 위한 요약이며 런타임의 union/정제 검사를 대체하지 않는다.

| State 필드 | 실제 형태·책임 |
|---|---|
| schemaVersion / contentVersion | `2` / `'2'` |
| worldId, revision, seed, rng, nextId, now | 세계 ID, 비음수 revision, 문자열 seed, 저장 가능한 RNG 정수, 다음 ID, 정수 게임 분 |
| player / npcs | 단일 Character / NPC ID→Character 사전. 고정 5명과 `resident_01`~`resident_15` |
| characterDefinitions | 인물 ID→세계별 초기 정의 snapshot. P2.1A 절 참조; 누락된 구형 v2는 이관 시 보충 |
| relations | NPC ID→플레이어에 대한 신뢰 0~100. 인물 간 신뢰는 eventSystem.bonds |
| facts | `{id, at, kind, text, actorIds?, causeIds?, outcome?, deaths?}` 원본 사실. outcome은 D20 5단계 |
| claims | `{factId, at, text, source}` 플레이어가 인지한 기록. 사실 발생 시각과 수신 시각을 구분 |
| memories | `{owner, factId, at, text}` 인물의 기억 |
| processed | 처리한 command ID 목록. 중복 ID 거절 |
| scenario / 서사 플래그 | `commoner \| aspirant`; met, pressure, decision, decisionDelivered, trial은 boolean. request는 scheduled/open/helped/declined/expired |
| activity / stopOnNews / lastResult | `null \| {remaining, martial}`, 중요한 연락 중단 설정, 최근 결과 평문 |
| seen / newsSummary | NPC ID→`{affiliation, at}` 마지막 확인 / 이미 수신한 소식 문자열 배열. 구형 v2에서는 각각 빈 값 기본 |
| campaign | 선택 캠페인 상태 또는null. P1.4A 추가 계약 참조 |
| eventSystem / autonomy | 아래 사건 상태 / `null \|` 자율 일정 상태. 구형 v2 autonomy 기본 null 이후 이관으로 초기화 |

### Character와 profile

Character는 `id, name, age, location, alive, affiliation, profession, goal, money, herbs, hp, insight, medicine, realm, qi, maxQi, martial, profile?, life?`이다. location은 chengdu/tang/qingcheng만 가능하다. age는 기존 정수 필드를 유지하며 출생 시각/현재 시간(사망자는 사망 시각)에 맞춰 검증·갱신한다. hp 0~100, insight 1~10, medicine 0~5(누락 시 0), realm 0~8, 자산과 무공별 누적 수련일은 비음수 정수, qi≤maxQi다. `martial`은 XP가 아닌 무공 ID→수련일 사전이다. 플레이로 지원하는 경지 성장 범위는 0~2이며 schema 허용 범위와 다르다.

profile은 origin, biography, attributes, personality, values, traits, longGoal, shortGoal, home, hook, contact, knownHubs, fatigue를 갖는다. attributes는 근골·민첩·감각·지략·화술·정신 1~10, 오성은 Character.insight다. personality는 9축 0~100, values는 기존 12가지 중 2~3개, traits는 등록 ID 최대 3개(현재 생성 인물 각 1개, 고정 인물은 빈 배열)다. shortGoal은 wealth/study/aid/social/travel/survival, hook은 obligation/apprentice/exile/loss다. longGoal은 구조화된 Goal 배열이 아닌 문자열이다. 정확한 인물 모델의 목표와 현재 한계는 [CHARACTER_SYSTEM](CHARACTER_SYSTEM.md), 행동 정책은 [NPC_AUTONOMY](NPC_AUTONOMY.md)를 따른다.

### 사건·전달·일정

| 저장 영역 | 실제 구조 |
|---|---|
| eventSystem.instances | `{id, templateId, at, role, status, deadline?, outcome?}`. 고정 단일 역할 인스턴스; status active/resolved/expired/cancelled |
| records | `{id, instanceId, effectIndex, at}`. 효과 적용 ID는 instanceId:index |
| jobs / completedJobs | 미래 작업 / 완료 ID. 종류 request/request_letter/deadline/decision/item/decline/decision_letter/return_item. 작업별 선택 필드 from/to/origin/destination/sentAt/factId/item 등 |
| knowledge | `{owner, factId, at, source}`. NPC 인지; source experienced/received/witnessed/migrated |
| clocks / bonds | trust·pressure·support 내부 시계 / `'A>B'`→신뢰 사전. B가 player면 기존 relations 사용 |
| runs | `{id, story, bindings, started, deadline, clock, status, messages}`. 역할명→실제 인물 ID, 진행도, 연쇄 전달 단계 |
| messages | `{id, from, to, origin, destination, sentAt, at, kind, factId, status, settledAt?}`. kind letter/information/item, 상태 pending/delivered/expired/failed. 경로는 발송 시 고정 |
| autonomy | version=1, completed(행동별 완료 집계), nextHookAt, schedules, decisions, failures |
| schedules[NPC ID] | `{next, task, serial, lastAction, lastTarget?, goal, cooldown, cycles}` |
| task | null 또는 `{action, target?, amount?, started, at, origin, fee}`. 실제 허용된 NPC 행동18종(social 포함), 수련 amount=1, 경로·기간·예약금 교차 검증 |

구형 v2 runs/bonds는 빈 배열/사전 기본값이다. 약초 발송은 보유량을 차감해 작업에 귀속시키고, 수신 또는 환원 때 이전한다. 현재 전달 가능한 물품 종류는 약초다. 기록된 수신 상태/효과 원장/완료 작업 ID가 재실행을 막는다. 상세 생명주기와 같은 시각 처리 순서는 [EVENT_DESIGN](EVENT_DESIGN.md), [WORLD_SIMULATION](WORLD_SIMULATION.md)이 기준이다.

### 명령·정적 콘텐츠·공개 데이터

실제 Command는 `{actorId?, id, expectedRevision, action, target?, amount?}`다. actorId 생략은 player. dispatch→quote/실행 재검사→효과→최종 StateSchema 검증→revision/processed commit을 따른다. 후보 조회는 시간/RNG를 소비하지 않는다.

정적 JSON은 content/events/storylets/casting/care_outcomes/decisions/correspondence/action_text/action_outcomes/traits 등 파일별 스키마로 읽는다. actions/routes의 일부 정의와 도메인 연산은 TypeScript다. 임의 코드 문자열과 eval을 지원하지 않는다. 등록된 조건·효과 전체가 최초 목표 op 목록과 같다는 뜻은 아니다.

`selectPlayerView`는 자기 상태, 현장의 생존 인물, 인지한 연대기·기억·초대·요청·소식, 가능한 행동을 반환한다. NPC profile/효용/내부 신뢰와 미도착 정보는 공개하지 않는다. 원본 저장 파일은 비밀을 포함할 수 있다. projection은 게임 내 스포일러 방지 경계이며 파일 분석 방지 보안 기능은 아니다.

## 현재 저장·이관 — IMPLEMENTED, 검증 범위 별도

IndexedDB DB `murim-save-v1`, DB version 1, object store는 **saves와 backups 두 개**다. 슬롯은 auto/manual이며 파일 내보내기는 export 봉투다. `SaveEnvelope {schemaVersion, contentVersion, slotId, worldId, savedAtISO, state}`에서 버전과 세계 ID를 내부 상태와 대조한다. savedAtISO의 실제 시계는 메타데이터만 담당한다. 한 트랜잭션으로 직전 백업과 새 저장을 처리하고 세계/revision 충돌을 검사한다. import 상한은 10MB, 불량/미래 버전은 거절한다.

v1을 LegacyStateSchema로 검증한 뒤 v2 사건 상태를 구성한다. 기존 사실·기억·RNG·세계 시각·인물·재산을 보존하며 기존 기억으로 지식을 복원하고 현재 요청 상태에 맞는 미래 작업을 예약한다. 기존 v2는 누락된 추가 필드를 기본값으로 읽는다. populate/initializeAutonomy는 없는 profile·가변 인물·일정만 보충하며 이미 생성된 인물과 진행 중 작업을 다시 뽑지 않는다. 생성에는 파생 seed를 써 기존 게임 rng를 소모하지 않는다. 읽기만으로 기존 IDB 원본을 덮어쓰지 않고 다음 저장에서 현재 상태를 기록한다.

S01/S02/S04 회귀는 PASS, 저장 실패 주입 S03 전체는 NOT RUN이다. 모든 미래 필드의 마이그레이션을 보증한 것이 아니다.

## 향후 목표 계약 — PLANNED / DEFERRED

다음은 초기 명세의 유효한 장기 목표다. 현재 State와 혼용하거나 현재 import에 요구하지 않는다. 상세 단계는 [로드맵](DEVELOPMENT_ROADMAP.md)을 따른다.

| 목표 | 현재와의 차이·상태 |
|---|---|
| 통합 WorldState.characters + playerCharacterId + controller | 현재 player/npcs 분리. 후계자 교체와 다세대에 필요한 목표, P2.1 DEFERRED |
| 부모·배우자 ID, Goal[]·Membership[] | P2.1A의 출생/사망 시각·age/alive는 구현. 가족/목표 배열은 미구현. 혈연 순환·제한 상속 검사는 B~E 도입 시 필수 |
| 7능력 통합 Attributes, aptitudes, 발견 특성, skills/XP, qiControl | 현재 오성 분리·무공 수련일·NPC profile 일부만 구현. P2.2/P2.3 DEFERRED |
| health/mental/피로/상처 entity | 현재 hp와 NPC profile.fatigue 중심. 상세 상태·effectiveRealm 규칙은 DRAFT, Q03/Q05 참조 |
| Relation 6축·관계 유형, Obligation 독립 원장 | 현재 단일 방향 신뢰와 기억 기반 공개 관계. 6축은 P2.1B PLANNED, 연애/혼인보다 선행 |
| Claim confidence/status/sourceId·왜곡/반증, Memory 중요도/감정/감쇠 | 현재 사실 참조와 텍스트·출처 중심. 지식 추론 확장은 PLANNED |
| Faction/RegionState, 인구·재정·결속·지도자·동적 경제 | 현재 소속 문자열·3거점. P2.4/Alpha DEFERRED |
| Settings 출생/천명/난이도/철인, activeSceneId | 현재 두 scenario와 stopOnNews. 장면 잠금은 미확정 Q04, 나머지는 장기 목표 |
| 통합 EventTemplate.roles·EventInstance.roles, Choice별 typed op | 현재 단일 역할 레거시와 다중 역할 correspondence 병존. 공통 authoring 규격 완전 통합은 PARTIAL |
| 일반 Message 첨부 자산·경로 재탐색·확신도 | 현재 제한된 전달 경로/약초. 우편망·다자산 확장은 PLANNED |
| IDB slots/archives store와 열전 | 현재 store 없음. 열전·계승 이후 도입 여부와 schema는 DRAFT |

목표 원칙은 JSON 직렬화, 안정 ID/순회, 참조 무결성, 미래/과거 정보 시각 정합성, 음수 자원 금지, 방향 edge 유일성, 중복 효과 방지다. 정적 카탈로그의 regions/locations/factions/origins/items/skills와 완전한 actions registry는 확장 목표이며 지금 존재하는 JSON 파일 목록으로 오인하지 않는다. 목표 op(은원 생성·해소, XP, 조직 변경 등)의 정확한 union과 migration은 구현 전 별도 결정·검수가 필요하다.

### 보존한 목표 predicate/effect 목록 — PLANNED

초기 조건 후보는 alive/sameLocation/ageRange/hasMembership/hasItem/hasSkill/hasTrait/knownClaim/relationAtLeast/hasMemory/hasObligation/beforeDeadline/eventNotSeen/realmAtLeast/healthAtLeast다. 효과 후보는 transferMoney/transferItem/changeCondition/addSkillXP/changeQi/learnMartial/changeRealm/changeRelation/addMemory/createObligation/resolveObligation/addClaim/sendMessage/scheduleJob/changeGoal/changeMembership/recordFact다. **현재 레지스트리의 정확한 op 이름 목록이 아니다.** typed union으로 정의하고 참조·수치·권한·인지 근거를 검증한 뒤 채택한다. 사망·조직 전환은 명시 도메인 연산으로 제한한다.

목표 Command의 eventId/choiceId/durationMinutes/typed args, Choice의 visibility/requirements/check/outcome effects, EventTemplate의 scope/modifiers/delivery/onExpire/followUpIds 등은 현재 `action/target/amount`와 사건별 계약에 부분 대응한다. 미지원 필드가 기존 저장에 누락되었다는 이유로 오류로 처리하지 않는다. `navigator.storage.persist()` 요청·열전 archives·Claim 확신도 등의 확장도 현재 저장 보장으로 약속하지 않는다.

## P1.4A 현재 계약 추가 — 저장 v2 유지

선택 필드 `campaign: null | CampaignState`를 추가했다. 구형 v1/v2의 누락 값은 null이고 읽기/메뉴 조회로 캠페인을 새로 만들지 않는다. 새 commoner 세계에서만 생성하며, 기존 세계·다른 시작은 실제 성도 현장 조건을 확인한 명령으로 시작한다.

| 필드 | 저장 계약 |
|---|---|
| version/id/started/deadline | 1 / sichuan_fracture / 생성 게임 분 / 생성+현재 DRAFT14일 |
| phase | open/shipping/settled/fractured/cancelled. 세계 원본이며 그대로 UI에 공개하지 않음 |
| pressure/progress/balanceDue | 내부 징후0~2/진행0~3/미정산 비용. 성공·부분 성공의 실제 자산·남은 책임을 구분하며 관계 점수와 별개 |
| focus/heard | 현재 node ID 또는null / 이미 들은 노드. 등록 노드·효과 원장과 교차 검사 |
| clues | origin/invoice/wages→플레이어가 실제 인지한 fact ID |
| attempts/receipts | 시도한 mediate/supply/pledge / 적용한 효과 key. 중복·미지원 key 거절 |
| runId/reportId/resultFact | 약초 인수·청무 서신 run / 실제 결과 fact 참조. 원고 ID·기한·참조 검사 |
| method/outcome | 실제 접근 또는independent / 공통5판정·명시적거절. 플레이어가 시도한 결과만 공개 가능 |
| declined/dismissed | 거절 여부 / 확인한 결과 안내를 마쳤는지. 초점은 전면 행동 잠금이 아님 |

공통 correspondence의 manuscript에 선택 `context:'campaign'`, run에 선택 `expiresBy`, `causes`를 추가했다. 일반 초대·자율 원고 선별에서 context 원고는 제외하고 캠페인 도메인이 기존 beginStory를 호출한다. 실제 deadline은 원고 종료와 expiresBy의 최솟값이며 기존 만료 우선/환원/수신 효과 규칙을 그대로 쓴다. causes는 첫 발신자가 알고 있는 원인 fact만 받으며 첫 발송 fact의 causeIds와 저장 검증에서 대조한다. 기존7원고/구형run은 선택 필드 없이 같은 동작이다.

`selectGameMaster`는 공개 상황·선택·단서·알려진 기한·자신의 판정 결과만 반환한다. 세계 phase·진행·원장·미도착 인수/사망·NPC 목표는 projection에 넣지 않는다. 원시 연산 getTrust/changeTrust/changeHerbs/learnFact/recordWorldFact/transferAsset을 effects.ts로 모으고 기존 import 경로의 re-export를 유지했다. 새로운 IDB store·서버·AI 의존성은 없다.

## P1.4B 대화 저장 계약 — IMPLEMENTED

봉투/State 버전은2를 유지한다. 선택 필드 `dialogue` 누락은 `{version:1,session:null,receipts:[],encounters:{}}`로 마이그레이션한다. 세션은 id/speaker/location/openedAt/topic/node/speech/result/closed를 보존한다. receipt는 actor/speaker/topic/choice/at/factId이고 조합 키는 고유하다. encounters는 `actor>speaker`→마지막 게임 분이다. 세션 인물·화제/노드·영수증 사실·시각·플레이어 claim 참조를 검증한다. 정적 원고는 dialogueContentSchema가 인물/무공/사건·후속 노드·변수와 허용 조건/효과를 검사한다. 상세 실행은 [DIALOGUE_SYSTEM](DIALOGUE_SYSTEM.md)을 따른다.

공통 Contest fact의 선택 필드 `check`는 die1..20/modifier정수/dc정수다. 과거 fact에 필수화하지 않는다. 실제 저장된 outcome과 함께 이번 판정을 설명한다. NPC 내부 신뢰·성격·목표를 공개 projection에 포함하지 않는다.

legacy Event Instance에는 선택 `actorId`를 추가했다. 신규 trigger는 실제 개시자를 저장한다. once_pair는 `(templateId, role, actorId)`의 방향성 있는 쌍으로 제한한다. 과거 actorId 없는 기록은 player가 개시한 것으로 해석하며 기존 once_world/once_character/cooldown 범위를 바꾸지 않는다. 종료·취소/효과 원장과 v1/v2 참조를 그대로 보존한다.

Correspondence의 선택 context에 `dialogue`를 추가한다. 신규2서신은 autonomous:true이지만 해당 문맥의 명시적 대화 선택에서만 시작한다. 일반 자율 후보/사연 목록에 자동 노출되지 않는다. 진행 중 run/message/clock은 기존 구조 그대로 저장한다. 만료 우선/반환/수신1회 규칙을 별도 대화 타이머로 구현하지 않는다.

## P1.4C 과제·GM·목표 저장 계약

봉투/State2·contentVersion2·IDB store를 유지한다. eventSystem의 선택적 encounters 누락은 `{focus:null,instances:[],dismissed:[],deferred:{}}`, State의 goals 누락은 `{active:null,records:[]}`로 이행한다. 정적 원고는 새 encounters.json/encounterContent schema이며 레거시/서신 원고와 타입을 공유하는 부분과 도메인 부분을 구분한다. 기존 jobs/runs/campaign/dialogue/autonomy/RNG·인물 ID를 변경하지 않는다.

조우 Instance: id/template/bindings/location/started/deadline/sign/source?/status/progress/clues/done/attempts/intent/snoozedUntil/hidden/participation/result?/outcome?다. status는 active/resolved/failed/cancelled/expired, participation은 offered/involved/declined/left다. 단서와 결말은 실제 fact ID다. 인물과 자산의 복사본이 아니라 기존 entity ID만 참조한다. deadline은 기존 절대 게임 분으로 nextEncounter를 기존 advance에 합친다. ID·시각·고정 배역·fact kind/원인·단서·목적·진척 경계·중복 시도/완료·초점 참조를 검사한다.

GM 읽음/보류는 dismissed fact ID[]와 deferred fact ID→게임 분이다. 알려진 fact만 정리하며 이 메타데이터를 두 번째 세계 시뮬레이션으로 사용하지 않는다. roleRule.idle는 새 선택 조건이며 기존 원고의 기본값false로 호환한다. eventConditions와 castingSchema를 추출해 레거시와 신규 조우가 같은 조건/배역 규칙을 사용한다.

개인 목표 active는 id/started/baseline, records는 id/started/ended/status(completed/abandoned)/factId다. 목표는 realm/learning/practice/medicine/work/wealth/bonds/campaign8종만 허용한다. 생업은 설정 시 기존 횟수를 baseline으로 잡으며 다른 목표는 실제 절대 상태를 조회한다. 완료는 목표별1회·영수증 fact ID 고유·완료 기록 시각/참조를 검사한다. 장면/과제/목표/기한/기존 예약의 왕복 및 불량 참조는 X14 검수에 포함한다.

원시 판정 check는 유지하되 상대의 숨은 modifier/DC를 직접 투영하지 않는다. publicText는 구형 저장에 남은 해당 형식의 렌더링 문자열도 가린다. 원고 내용이나 세계의 사실/RNG를 마이그레이션 명목으로 바꾸지 않는다. 미래 DRAFT 수치/템플릿 계약 변경 시에는 저장·콘텐츠 이관을 별도로 검토해야 한다.

## P1.4D 콘텐츠 팩과 호환 저장

schema/contentVersion은 기존2를 유지하며 v1/v2 이관을 보존한다. `eventSystem.encounters.episodes`는 확장 에피소드 Instance 배열, `retired`는 세계 개시 시 적격 배역/조건이 없어 종료된 템플릿 ID 목록이다. 둘 다 누락 시 빈 배열 기본값이다. 기존 instances와 같은 Instance schema·공통 실행기·판정/효과/단일 scheduler를 사용한다. 두 배열을 합쳐 ID/배역/단서/진척/시도/기한/결과/원인 참조를 검증하고 retired의 미등록/중복/동시 실행을 거부한다. 기존 콘텐츠 묶음/저장 계약은 삭제하지 않는다.

`expansion.json`14정의에는 category·discovery·선택적worldAt·followPrincipal(실제 주체 위치 추종), 기존 roles/conditions/intents/steps/independent/next가 있다. 새 조건 episode(실제 결과 상태/known 또는world)·campaign_closed·value·resource_at_least, 배역 sharedWith/sharedKind/receivedFrom(도움 방향 확인)(양쪽 actorIds와 실제 knowledge), 효과 purpose(실제 goal/profile.longGoal/shortGoal, 선택적profession), 단계 shareSource(현재 known 원인 fact를 현장 대화에서 전달)를 추가했다. 임의 실행 코드/평가 가능한 문자열은 없다. worldAt과 deadline은 같은 정수 분 시간축이며 만료가 같은 분의 배송/행동보다 먼저다. 일반 수련/노동 때문에 확장 장면을 즉시 파기하지 않지만 현장 응답에는 idle을 재검사한다. 이동/사망/행동불능은 유효성을 끊는다.

`expansion_dialogue.json`14화제와 원래28화제를 전체42화제로 합친다. scene_known은 실제 sign claim, episode는 실제 result claim/허용 상태를 요구한다. 기회는 기존 encounter command를 반환하고 조회는 상태/RNG를 변경하지 않는다. end/topics 예약어를 원고 선택 ID로 금지한다. 공개되지 않은 원격 fact는 명시적 증언 전 자동 공개하지 않는다.

content.martial의12종은 playable(default true)와 선택적episode 전수 선행 조건을 가진다. martial_catalogue.json은12항목의 계보/등급/원리/전수/수련/6단계/초식ID/전술/한계/호환/CCG·설정 상태를 검증한다. 설정 전용6종은 배우기/수련/해당 항목만으로 비무 권한을 얻지 못한다. 기존 저장4종의 ID/누적일/효과는 보존한다. 상세 카드/무기/독/내상 저장 모델은 PLANNED다.

assets.json/엔진 projection 계약은 ASSET_GUIDELINES, 출처/권리 정본은 루트 ASSET_REGISTRY다. 현재 manifest는0항목. artwork projection은 인지한 실제 장면에만 연결하고 미등록/실패는 텍스트 fallback이다. 월드 사실을 에셋이나 UI 상태에 따로 저장하지 않는다.

## P2.1A 저장 확장 (2026-11-28)

저장 envelope/state 버전은 **2 / contentVersion 2**를 유지하는 하위 호환 추가 필드다. characterDefinitions와 Character.life를 추가하고 v1/v2는 기존 migrateState 경로로 정규화한다. IndexedDB store/transaction/revision/백업/import10MB 계약은 변경하지 않는다.

| 필드 | 실제 계약 |
|---|---|
| characterDefinitions[id] | definitionSchema. id/name/kind(player,fixed,generated), birth, initial, 선택 narrative |
| birth | signed safe integer minute(현재 강호력 시작 이전은 음수), provenance estimated_creation/estimated_migration/canon_confirmed. 현재 활성 인물은 모두 추정 |
| initial | at/age/origin/affiliation/profession/goal, optional personality9축, values/traits/aptitudes. 생성 또는 이관 시점 snapshot이며 역사 전체를 소급 확정하지 않음 |
| narrative | character_definitions.json에서 선별한 기존5인 DRAFT 메모. authoringId/source/revision·earlyLife/desires/fears/needs/contradictions·적성/특성/개인서사 후보·외형 참조·도덕 저작 메타데이터. 실제 기억/지식/인연과 별개 |
| Character.life.death? | at(비음수 게임 분), provenance observed/estimated_migration. 실제 사망 정책을 변경하지 않고 이미 사망한 상태의 나이 기준만 보존 |
| birthday fact | 기존 facts에 kind=birthday, actorIds=[해당 인물]. 자기 기억/NPC 자기 지식만 추가하며 플레이어 생일만 claim. 기존 원장/ID와 같은 저장 경로 |

생성 시 seedWord(seed+'-birth-'+id)%360으로 직전 생일 이후의 일수를 정한다. 출생 분 = floor(now/DAY)*DAY - 저장 나이*360*DAY - 그 일수*DAY. RNG 상태를 소비하지 않는다. 구형 저장은 **로드 시각과 저장된 나이를 기준**으로 같은 계산을 하여 갑작스러운 나이 증가·가짜 과거 생일·자산/관계 재생성을 방지한다. 기존 정수 나이가 수년 동안 고정이었을 때 그 과거 전체를 소급 재계산하지 않는다. 새 정의를 처음 보충할 때만 수행하며 이후 로드에서는 저장된 출생/초기 정의를 우선한다.

정의 목록과 인물 ID, 출생≤초기 시각·초기 나이 일치·현재 나이·사망≤현재 시각과 생존 모순을 검증한다. 부분 정의/불량 birth/age 불일치는 import 거부하며 유효한 기존 슬롯을 보존한다. Character의 age는 기존 참조 호환을 위한 검증된 캐시이며 별도 가변 인물 집합을 만들지 않는다. 공통 접근자는 player/npcs를 직접 참조한다. 향후 WorldState.characters/playerCharacterId 통합은 B~E에서 저장 이관과 함께 검토하며 이번에 ID/세계/대상을 바꾸지 않는다.


## UI/UX V3 공개 projection (2026-11-29)

저장 schema/contentVersion·인물/세계/일정·RNG 계약은 변경하지 않는다. selectPlayerView의 selfId는 실제 현재 playerCharacterId, dialoguePersonId는 공개 중인 세션의 화자다. 근거리 people.artwork는 기존 생존/위치/인지 조건의 대표 이미지, relationships의 태도는 현재 관측 값/미확인, 상태는 실제 인지한 사망/현장/미확인만 표시한다. chronicle.actors와 deaths는 현재 인물의 인지 claim에서 현재 만나거나 공유 기억/가족/직접 확인 이력이 있는 ID만 연결하며 원시 Fact의 비공개 actorIds를 그대로 내보내지 않는다.

selectCombat은 자신의 실제 초식 명칭/원리/거리/자세/비용·유효 Offer와 상대의 알려진 ID, 실제 참여한 공방의 공개 기록을 제공한다. 각 기록에는 합 번호/자기 실제 주사위/공개 보정만 포함한다. 현재 NPC 확정 의도/정확 능력/상대 주사위와 내부 보정은 포함하지 않는다. UI의 아직 확정하지 않은 카드·선택한 인물/무공·목록/탐색 필터는 별도 지역 상태이고 저장/조회로 command를 만들지 않는다. command·판정·비용/효과 처리 코드는 그대로다.

## 견문첩 저장 계약 (2026-11-30)

v2 additive `folios: Record<실제 인물ID, Folio>`이며 구형 v1/v2 누락은 빈 객체로 이관한다. 기존 세계/시간/RNG/인물/대화·공방·일정 상태는 재생성하지 않는다. Folio는 version1, 구매 Fact ID, notes(page/subject/fact/at/approach/outcome), reports(category/fact), discussions(category/npc/fact)를 저장한다. 실제 보유자 원본은 기존 인물 상태이며 이 필드는 도판 활동 기록만 담는다. 계승·조작 대상 변경 시 타인의 견문을 자동 복사하지 않는다.

공개 도판 ID는 출처별 순번으로 고정하고 subject로 변형 중복을 묶는다. 모든 Fact/인물/도판/중복·미래 시각 참조를 import에서 검사한다. 배포 해제된102개 ID는 folio_retired의 최소 참조로 과거 독해/성장/과제 근거를 보존하되 현재 선택 이미지로 노출하지 않는다. 현재 페이지 목록·전체 원본 인벤토리와 저장은 독립하며 목록 변경을 이유로 보상/생애를 다시 적용하지 않는다. 세부 행동은 ACTION_SYSTEM, 원본/생성물은 ASSET_REGISTRY가 정본이다.

## G3 additive 저장 계약

v2 `g3`는 nullable 기본null, 기존 저장 load에서 enable/새 NPC를 호출하지 않는다. 명시 신규 설정은 version1/started/entry, reservations(기존 NPC 약초의 내부 유보, 별도 재고가 아님), 현재 scene(entry/at/ID), 완료 scenes(entry/result/choice 참조), tournament, rain이다. 실제 인물은 기존 npcs·characterDefinitions·autonomy만 단일 원본으로 사용한다. 유진 yu_jin/NPC-006, 백설 baek_seol/NPC-008, 홍매 hong_mae/NPC-031, 당문혁 tang_munhyeok/NPC-037, 윤소백 yun_sobaek/NPC-038, 장세복 jang_sebok/NPC-041을 안정 ID로 추가했다.

story는 기존 version1/phase/choices 구조에 chapter sichuan_02와 optional history(previous chapter/entry/conclusion/at)를 허용한다. 현재·과거 장/소유 인물/Fact·시간·진행 순서를 검증한다. 원문 장면 JSON은 런타임 저장이 아니다. 실제 scene/choice/화자와 완료 Fact 종류, 대진 Fact(draw)·공방·승자/결과와 배역, 공급의 수령자/자산·예약·도착/배정량/합계·원인 Fact를 import에서 검사한다.

계약의 운송 중 물량은 공급자 약초에서 이미 차감한 실물 보관 기록이다. 인수 때만 수령자에 더하고 적격 배정분을 소비한다. 인수 실패 물량은 계약의 미인수 몫에 남으며 가짜 반환을 만들지 않는다. source/receiver 중 하나가 player일 수도 있으므로 공통 characterById를 사용한다. 기존 v1/v2, 삶·RNG/세계 ID·지식/기억·원장/공방/대화/예약·JSON/gzip 저장 계약은 유지한다.
