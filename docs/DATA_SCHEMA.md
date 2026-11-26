# DATA SCHEMA v1.0

## 1. 저장 및 데이터 원칙
정적 catalog와 mutable WorldState 분리. 문자열 ID는 immutable, 배열 순회 및 이벤트 정렬은 안정적으로. JSON serializable, 시간 정수 minute, 화폐 정수 소단위. undefined/Date/Map/Set/class instance를 저장하지 않는다. 타입 검증과 런타임 검증(예: Zod)을 병행한다. 아래는 최소 계약이며 구현에 맞춰 optional 필드를 단계적으로 확장한다. 엔진 상태를 UI가 직접 수정하지 않는다.

```ts
type Id = string;
type Minute = number;
type Attributes = Record<'strength'|'insight'|'agility'|'perception'|'strategy'|'speech'|'will', number>;
type Realm = 0|1|2|3|4|5|6|7|8;
type Settings = {
  start: 'birth'|'scenario'; generation: 'random'|'custom';
  fate: 'ordinary'|'blessed'|'chaos'; difficulty: 'easy'|'normal'|'hard';
  saveMode: 'normal'|'iron'; stopOnImportantNews: boolean;
};
type Character = {
  id: Id; templateId?: Id; name: string; birth: Minute; death?: Minute;
  regionId: Id; locationId: Id; originId: Id; controller: 'npc'|'player';
  attributes: Attributes; aptitudes: Record<string,number>;
  traitIds: Id[]; discoveredTraitIds: Id[]; skills: Record<Id,number>;
  realm: Realm; martialXP: Record<Id,number>; maxQi: number; qi: number; qiControl: number;
  health: number; hp: number; mental: number; fatigue: number; injuries: Id[];
  personality: Record<string,number>; values: Id[]; goals: Goal[];
  professionId: Id; affiliations: Membership[]; money: number;
  items: Record<Id,number>; parentIds: Id[]; spouseIds: Id[];
};
type Goal = { id:Id; kind:string; targetId?:Id; priority:number; status:string };
type Membership = { factionId:Id; rankId:Id; joinedAt:Minute; leftAt?:Minute };
type Relation = {
  from:Id; to:Id; trust:number; affection:number; respect:number; liking:number;
  fear:number; resentment:number; types:string[]; lastInteraction?:Minute;
};
type Memory = { id:Id; ownerId:Id; factId:Id; learnedAt:Minute; importance:number; source:'direct'|'witness'|'reported'; emotion?:string };
type Obligation = { id:Id; debtorId:Id; creditorId:Id; factId:Id; kind:string; status:'open'|'fulfilled'|'broken' };
type Claim = { id:Id; ownerId:Id; factId?:Id; subjectId?:Id; text:string; sourceId?:Id; learnedAt:Minute; confidence:number; status:'rumor'|'inferred'|'confirmed'|'disputed' };
type Message = { id:Id; fromId:Id; toId:Id; claimIds:Id[]; sentAt:Minute; deliverAt:Minute; status:'pending'|'delivered'|'failed' };
type Fact = { id:Id; at:Minute; kind:string; actorIds:Id[]; locationId?:Id; causeIds:Id[]; payload:Record<string,unknown> };
type Faction = { id:Id; regionId:Id; leaderId?:Id; treasury:number; cohesion:number; influence:number; status:'active'|'split'|'dissolved'; backgroundMembers:number };
type RegionState = { id:Id; population:number; security:number; trade:number; harvest:number; detail:'full'|'summary' };
type WorldState = {
  schemaVersion:number; contentVersion:string; worldId:Id; revision:number;
  seed:string; rngState:number; nextId:number; now:Minute; playerCharacterId:Id;
  settings:Settings; characters:Record<Id,Character>; relations:Relation[];
  memories:Memory[]; obligations:Obligation[]; claims:Claim[]; messages:Message[];
  factions:Record<Id,Faction>; regions:Record<Id,RegionState>;
  facts:Fact[]; events:Record<Id,EventInstance>; queue:ScheduledJob[];
  processedCommandIds:Id[]; activeSceneId?:Id; activity?:Activity;
};
type ScheduledJob = { id:Id; at:Minute; kind:string; entityIds:Id[]; payload:Record<string,unknown> };
type Activity = { id:Id; actorId:Id; kind:string; endsAt:Minute; remainingMinutes:number; status:'running'|'paused' };
```

## 2. 이벤트 및 명령 계약
정적 template의 조건은 op enum+typed args. 아래 구조의 `args`는 설명상 축약; 실제 구현에서는 discriminated union으로 각 op를 제한한다. role ref는 인스턴스 생성 시 entity ID로 확정. 조건/효과의 참조는 content 검증에서 검사한다.

```ts
type Op = { op:string; args:Record<string,unknown> };
type Outcome = 'critical_success'|'success'|'partial'|'failure'|'critical_failure';
type Choice = { id:Id; label:string; visibility:Op[]; requirements:Op[];
  actionId:Id; costMinutes:number; check?: { attribute:keyof Attributes; skillId?:Id; dc:number };
  effects?:Op[]; outcomes?:Record<Outcome,{text:string;effects:Op[]}> };
type EventTemplate = { id:Id; title:string; category:string; priority:1|2|3|4|5;
  trigger:string; scope:string; roles:Record<string,Op[]>; conditions:Op[];
  weight:number; modifiers:{when:Op[];factor:number}[];
  repeatPolicy:'once_world'|'once_character'|'once_pair'|'cooldown'|'repeatable';
  cooldownMinutes?:number; durationMinutes?:number; delivery:'scene'|'letter'|'rumor'|'summary';
  text:string; choices:Choice[]; onExpire:Op[]; followUpIds:Id[] };
type EventInstance = { id:Id; templateId:Id; roles:Record<string,Id>;
  createdAt:Minute; deadline?:Minute; status:'scheduled'|'active'|'resolved'|'expired'|'cancelled';
  knownAt?:Minute; selectedChoiceId?:Id; outcome?:Outcome; factIds:Id[] };
type Command = { id:Id; expectedRevision:number; actorId:Id; actionId:Id; targetId?:Id;
  eventId?:Id; choiceId?:Id; durationMinutes?:number; args?:Record<string,unknown> };
```

P1 조건 registry: alive, sameLocation, ageRange, hasMembership, hasItem, hasSkill, hasTrait, knownClaim, relationAtLeast, hasMemory, hasObligation, beforeDeadline, eventNotSeen, realmAtLeast, healthAtLeast. 효과 registry: transferMoney, transferItem, changeCondition, addSkillXP, changeQi, learnMartial, changeRealm, changeRelation, addMemory, createObligation, resolveObligation, addClaim, sendMessage, scheduleJob, changeGoal, changeMembership, recordFact. 각 op가 참조와 수치 범위를 검증. 관계 효과는 인지 근거 필요. 사망/조직 상태는 도메인 command로 처리. 등록되지 않은 op는 오류로 중단.

## 3. 원본 및 공개 projection
WorldState는 엔진과 저장에서만 접근. `selectPlayerView(state)`는 자기 수치 및 발견 특성, 인지한 타인 정보, 현재 위치, 공개 장면/선택, 알려진 기록을 제공. 정확한 NPC 능력·내부 관계·미확인 사실·숨은 조건은 제외. `selectKnownCheck`는 공개된 판정 정보만 반환. 판정과 결과 로그는 원본에서 보존. 개발용 디버그 UI는 production에서 노출하지 않는다. 로컬 보안 경계가 아니라 스포일러 방지 설계.

## 4. 정적 데이터
regions, hubs, locations, routes, factions, characterTemplates, originTemplates, traits, martialArts, skills, items, actions, eventTemplates. 참조 ID 중복/누락, route 양 끝점, 날짜/성별 등 설정 충돌, 이벤트 outcomes 5단계, 후속 ID, 텍스트 placeholder, 가중치 음수 검사. 콘텐츠 스키마는 버전 관리; 세이브에 적용된 catalog 버전을 기록. 제거/변경은 migration 또는 호환 불가 안내.

## 5. 저장 구조
`SaveEnvelope { schemaVersion, contentVersion, slotId, worldId, savedAtISO, state }`. 실제 시각 savedAtISO는 저장 메타데이터로만 사용. 게임 난수/시간에는 영향 없음. IndexedDB store: slots(메타), saves(현재), backups(직전 유효본), archives(열전, 이후 단계). 한 트랜잭션에서 저장/메타/직전 백업. 오류 시 rollback 및 이전 정상 데이터 유지. 저장 이후 commit 성공 UI, 실패 시 export 제안. import 크기 상한(초기 10MB, 실제 검증), JSON/schema/version/ID/불변조건 검사; 실패 시 기존 데이터 보존. 미래 버전 거절. 복수 탭 동시 편집 시 revision 검사로 덮어쓰기 방지. 파일은 외부 코드 실행 없이 파싱. `navigator.storage.persist()` 지원 시 요청 가능하나 저장 지속 보장 금지. 내보내기/가져오기는 P1 필수. 동일 시드/명령/저장 RNG state에서 엔진 결과 동일, AI 출력은 이후 별도 기록.

## 6. 공통 불변조건
ID 참조 무결성; 생존 플레이어 또는 사망/종료 상태; 출생≤현재, 사망≥출생; dead actor 행동 금지; 한 명은 한 location; qi≤maxQi; hp/mental/fatigue/health 0..100; 음수 화폐/아이템 금지; 관계 값 0..100; 방향성 edge 유일; 부모 관계 순환 금지; 배경 인력 중복 집계 금지; 처리된 command/event 효과 중복 금지; 예약 시각은 과거에 남지 않도록 expire/resolve; 정보 learnedAt≥사실 발생시각(회귀 예외는 별도 명시). 새 상태 검증 실패 시 원본 유지.

## 7. P1.1 실제 저장 및 사건 데이터

현재 상태/봉투 버전은 `schemaVersion: 2`, `contentVersion: '2'`다. `eventSystem`은 `instances`, 개별 `records`, 미래 `jobs`, 완료된 `completedJobs`, NPC별 `knowledge`, `clocks`를 포함한다. 요청 instance의 상태는 active/resolved/expired/cancelled이고, 기한과 판정 결과는 선택적으로 저장한다. 발송 중 약초는 인물 재고에서 차감되어 job에 담기며 성공·반환 시에만 수신자에게 이전한다.

v1 봉투와 상태를 먼저 기존 스키마로 검증하고, 시간·seed·RNG·revision·인물·사실·기억을 보존한 채 v2로 바꾼다. 기존 저장에 없는 의술 숙련은 0으로 초기화하며 과거 NPC 기억에서 지식 참조를 복원하고 현재 요청 단계에 맞는 미래 기한 또는 결과 서신을 예약한다. 이미 처리된 과거 효과를 재실행하지 않는다. 불일치·미래 버전은 거절한다. IndexedDB의 원본은 읽기 시 그대로 두며 다음 정상 저장에서 v2로 기록하고 직전 슬롯을 백업한다. 파일 가져오기도 같은 변환과 검증을 거친다.

현 구현은 `jobs` 종류와 effect op가 명시된 enum으로 제한되며, 인물 ID·템플릿·작업의 필수 인자·완료 ID 중복·사실/지식 시각을 검사한다. 위 본문에 열거된 모든 미래형 필드와 전체 op registry가 이미 구현되었다는 뜻은 아니다.

## P1.1 FINAL 추가 필드

v2의 eventSystem.runs에 사건 ID, 원고 ID, 역할별 인물 ID, 시작·기한, 진행도, 상태, 순서 있는 메시지를 저장한다. 각 메시지에는 발신자·수신자, 출발·목적 거점, 발송·도착 분, 사실 ID, 종류와 전달 상태가 있다. 도착할 때 경로를 다시 확인한다. 단계의 전달 상태가 효과의 처리 기록이므로 재개 시 다음 미처리 단계만 평가한다. NPC 사이의 방향성 신뢰는 bonds에 저장하며 플레이어를 향한 기존 관계는 relations에 둔다.

기존 v2에서 두 필드가 없으면 각각 빈 배열과 빈 사전으로 읽는다. 기존 큐에 이미 떠난 당소연의 물품은 그 큐에서 마저 처리한다. v1은 기존 절차로 이관한다. 첨부 가능 자산은 현재 경제에 구현된 약초 한 묶음이며, 새 연쇄 사건의 배송 취소 시 발신자의 보유분으로 환원한다. 사망자의 보유분도 그 인물의 기록에 귀속된다.

메시지 상태는 pending, delivered, failed, expired 중 하나다. 처리가 끝나면 settledAt에 실제 처리 분을 기록한다. 저장 검증은 역할과 원고, 단계별 발신·수신·발송 시각, 기한과 진행도 합계, 상태와 처리 분, 사실 참조를 대조한다. 플레이어가 발송을 보았더라도 멀리 있는 수신자의 기억과 그가 발신자를 향해 형성한 신뢰는 인연 화면에 공개하지 않는다.

## P1.3 저장 및 이관

저장 봉투와 상태의 버전은 v2를 유지한다. autonomy.version은 1이며 schedules에 인물별 다음 시각, 진행 중 행동·대상·기간·출발지·예약금, 일정 번호, 최근 행동, 평가 주기와 목적을 저장한다. completed는 완료 행동 집계다. 인물의 profile에는 출신·과거, 능력·성격·가치·특성, 목표·개인 갈등, 지인·알고 있는 경로와 피로가 있다. newsSummary는 이미 플레이어에게 도착한 소식만 담는다.

v1은 기존 사건·배송 이관을 거친다. 기존 v2에 자율 일정이 없으면 인물 15명을 시드로 보충하고 읽은 게임 분 이후의 일정을 잡는다. 기존 고정 인물과 재산·기억·사건 큐·RNG를 보존한다. 새 저장은 생성 상태를 다시 뽑지 않고 그대로 복원한다. 추가 인물과 연락처, 배역·메시지 참조, 일정의 행동 종류·시각·기간·예약금도 검증한다.

사망은 기존 인물 기록에 남으며 일정과 새로운 배역에서 제외된다. 같은 로컬 저장 파일을 직접 편집하는 것까지 막는 보안 모델은 기존과 같다.

지식의 source에는 experienced, witnessed, received, migrated가 있다. 부고 전언은 메시지 사실의 causeIds로 발신자가 알고 있던 원본을 연결한다. 수신 시 원본 사실에 대한 인지 시점과 출처를 기록하며 원본의 발생 시각을 바꾸지 않는다.
