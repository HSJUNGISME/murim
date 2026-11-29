# 武林 · MURIM

한국어 텍스트 기반 싱글 플레이 ABSOLUTE SANDBOX TRPG. 사천에서 인물의 행동과 인연이 실제 세계와 다른 인물의 미래에 영향을 준다. 핵심 독자는 20대 남성 무협 웹소설 독자이며 무료 공개 웹게임을 목표로 한다.

통합 개발 명세는 v1.1이다. 현재 앱은 P1.3 기반·P1.4A 캠페인·P1.4B 맥락 대화·P1.4C 조우/과제/개인 목표·P1.4D 14후속/12무공 설정를 가진 부분 시제품이며 package 버전은 0.1.0이다. P1.5 기본 안정화·이미지5유형 표시 환경(후속 Artwork v1.1:173후보/15실제 이미지22바인딩)과 P2.1A 인물 정의/상태·추정 출생/생일/나이 기반을 추가했다. P2.1B~E의 관계6축/상호 의사·혼인/실제 자녀/출생 시작·사망/별도 상속/같은세계 계승을 최소 범위로 연결했다. 세부 생애 규칙은 DRAFT이고 전체 P1 검수·장편 가족 콘텐츠와 웹게임 공개는 후속이다. P2.2A~F에서는6무공/12초식의1대1 공방·편성·부상·제한 창안/전승을 연결했다. P2.3A~F는 V3 위에 조건부 생성·7능력/11분야 적성·일반27특성·실제 경험의 발견/변화·천명/희귀 시작·경제 난이도/자율 철인을 최소 범위로 연결한다. 계수와 희귀 과거는 DRAFT이며 전체 인물/역사 시뮬레이션 완료가 아니다. 핵심 게임은 계정·서버·AI API 없이 로컬에서 실행한다.

## 실행과 검증

Node.js24.22.3에서 검증했다. 최신 실행 환경·검수 범위·미검증 항목은 IMPLEMENTATION_STATUS에 기록한다.

```sh
npm ci
npm run dev
```

터미널에 표시된 주소를 연다. 직접 만들기 또는 무작위 생성으로 성도 약방 보조·청성 입문 후보·성도 출생 가정 중 하나를 시작한다. 성도에서는 ‘수레와 장부를 살핀다’에서 첫 갈등과 한석·서연의 증언을 따라가거나 자유 행동을 선택한다. 무작위/청성 시작은 실제 성도에 도착한 뒤 조건에 맞을 때 참여한다. 대화를 모은 뒤 중재·약초 분담·품삯 담보를 선택할 수 있다. 교류·생활·수련·이동·기존 사연도 계속 사용할 수 있다. 일반 대화에서는 화제→질문→응답을 선택한다. 한석의 구급 약재와 진무결의 문답 서신은 실제 전달 시간이 필요하며 전수/거래는 별도 행동이다. 생업·탐색·청성의 전수/수련 뒤에는 조건에 맞는 새 조우를 발견할 수 있다. 중요한 상황에서는 목적과 접근을 고르고, 거절·보류·이탈하거나 다른 삶을 이어갈 수 있다. 나의 목표는 선택 사항이다. 모바일에서는 상단 전체 메뉴/소식과 하단 빠른 탐색을 사용한다. 무학은 도감·편성·수련·창안/전승으로 나뉘고, 인물/가족·인연·기록은 실제 ID 링크로 이어진다.

```sh
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
```

Chromium과 로컬 포트 실행 권한이 필요하다. 저장은 IndexedDB에 남으며 일반 모드에서 수동 슬롯·직전 백업·파일 가져오기와 내보내기를 지원한다. 철인은 자동 저장/내보내기·장애 복구를 유지하면서 정상 진행의 수동/과거 불러오기를 제한한다. 기존 v1·v2는 검증과 이관을 거친다. 무학의 독립 편성 화면에서 익힌 초식을 편성하고 교류에서 무학공방을 선택한다. 큰 생애는 압축 .json.gz로 내보내고 가져올 수 있다. 기기를 옮기거나 브라우저 데이터를 지우기 전에 저장 파일을 내보낸다.

개발 작업의 기본 검수는 typecheck/test/build이며 주요 UI·게임 진행 변경에는 관련 E2E를 추가한다. 집중 검수와 우선순위는 [AGENTS](AGENTS.md) 및 [로드맵](docs/DEVELOPMENT_ROADMAP.md)을 따른다.

## 문서 지도

| 문서 | 관리 범위 |
|---|---|
| [AGENTS](AGENTS.md) | 개발·문서·검증·Git 작업 규칙 |
| [PROJECT_SPEC](docs/PROJECT_SPEC.md) | 통합 명세 v1.1, 핵심 목표·철학·상태 정의 |
| [DECISION_LOG](docs/DECISION_LOG.md) | 최초 33개와 후속 결정, 근거·SUPERSEDED 연결 |
| [WORLD_BIBLE](docs/WORLD_BIBLE.md) | 지리·시대·세력·무학 세계관 |
| [WORLD & LORE](docs/world_lore/README.md) | 원본204파일·DRAFT 저작 색인552개·충돌/후속 의존성. 기존5인 메타데이터/3연애 원고 일부 선택 적용 |
| [CHARACTER_SYSTEM](docs/CHARACTER_SYSTEM.md) | 인물 생성·능력·성격·관계·생애 목표 |
| [TRPG_RULEBOOK](docs/TRPG_RULEBOOK.md) | 판정·전투·성장 규칙과 현 구현의 차이 |
| [ACTION_SYSTEM](docs/ACTION_SYSTEM.md) | 명령·대상·비용·판정·공통 행동 처리 |
| [NPC_AUTONOMY](docs/NPC_AUTONOMY.md) | NPC 후보·Utility·지식·독립 일정·후속 이야기 |
| [WORLD_SIMULATION](docs/WORLD_SIMULATION.md) | 단일 시간축·공간·경제·조직·역사 |
| [EVENT_DESIGN](docs/EVENT_DESIGN.md) | 사건 조건·배역·기한·시계·정보·효과 |
| [NARRATIVE_ENGINE](docs/NARRATIVE_ENGINE.md) | 실제 결과·관찰자·서술의 경계 |
| [NARRATIVE_POLICY](docs/NARRATIVE_POLICY.md) | 성숙한 인간 군상과 콘텐츠 표현 기준 |
| [CONTENT_GUIDELINES](docs/CONTENT_GUIDELINES.md) | 인물·Storylet·장소·무공·특성 제작과 집계 |
| [PROTOTYPE_CONTENT](docs/PROTOTYPE_CONTENT.md) | 현재 카탈로그와 보존한 사천 콘텐츠 목표 |
| [CAMPAIGN_SYSTEM](docs/CAMPAIGN_SYSTEM.md) | 계층적 갈등·사천의 균열·참여/독립 진행 |
| [GAME_MASTER](docs/GAME_MASTER.md) | 규칙 기반 상황·징후·기회·후속 장면 선정 |
| [SCENE_SYSTEM](docs/SCENE_SYSTEM.md) | 장면 유형·목적/접근·전이·중단/이탈 |
| [DIALOGUE_SYSTEM](docs/DIALOGUE_SYSTEM.md) | 맥락 화제·세션·판정·기억·반복·후속 행동 |
| [LITERARY_REFERENCE](docs/LITERARY_REFERENCE.md) · [NARRATIVE_PATTERNS](docs/NARRATIVE_PATTERNS.md) · [DIALOGUE_GUIDELINES](docs/DIALOGUE_GUIDELINES.md) | 공개 문학 근거·독자 원고 패턴·인물 목소리 |
| [GAME_DESIGN](docs/GAME_DESIGN.md) | 시작·장면·선택·기록·종료의 플레이 흐름 |
| [UI_DESIGN_SYSTEM](docs/UI_DESIGN_SYSTEM.md) | Pretendard·UI V3·반응형·접근성 |
| [MARTIAL_ARTS_SYSTEM](docs/MARTIAL_ARTS_SYSTEM.md) · [CARD_COMBAT_SYSTEM](docs/CARD_COMBAT_SYSTEM.md) | 12무공 설정/6전수와 향후 CCG 무학공방 |
| [ART_DIRECTION](docs/ART_DIRECTION.md) · [CHARACTER_DESIGN_BIBLE](docs/CHARACTER_DESIGN_BIBLE.md) · [ASSET_GUIDELINES](docs/ASSET_GUIDELINES.md) | 시각 방향·인물 디자인 확인 상태·이미지 연결/fallback |
| [ASSET_REGISTRY](ASSET_REGISTRY.md) | ART DIRECTION 우선순위·외부 에셋 출처/권리·고지·용량/성능 |
| [DATA_SCHEMA](docs/DATA_SCHEMA.md) | 실제 타입·Zod·저장·이관과 목표 데이터 |
| [ACCEPTANCE_TESTS](docs/ACCEPTANCE_TESTS.md) | 구현 완료 판단 기준·검수 ID |
| [PLAYTEST_PROTOCOL](docs/PLAYTEST_PROTOCOL.md) | 최초 5분·30분 연속 사용자 플레이 검수 |
| [IMPLEMENTATION_STATUS](docs/IMPLEMENTATION_STATUS.md) | 실제 구현·감사 불일치·직접 실행한 검증·남은 범위 |
| [DEVELOPMENT_ROADMAP](docs/DEVELOPMENT_ROADMAP.md) | P1.0~P3의 순서·선행 조건·완료 기준 |
| [REFERENCE_ANALYSIS](docs/REFERENCE_ANALYSIS.md) | 참고 개념·출처·MURIM 적용과 확인 한계 |
| [CHANGELOG](CHANGELOG.md) | 근거가 있는 변경 이력 |

명시적으로 확정된 최신 사용자 결정 → 해당 시스템 정본 → 작업 범위·검수 기준 순으로 대조한다. 구현 상태는 검증 상태와 별도로 기록한다. 충돌이 해결되지 않으면 DECISION_LOG의 추가 결정 항목에 남긴다. 코드의 실제 계약은 DATA_SCHEMA, 실행 결과는 IMPLEMENTATION_STATUS에서 찾는다.

## 보존과 저장소 운영

최초 프롬프트는 [개발 이력](prompts/01_INITIAL_DEVELOPMENT.md)으로, 기존 명세·로드맵·진행 기록은 [보관 문서](docs/archive/)로 남긴다. 현재 규칙은 위 정본을 따른다.

개인 Public 저장소는 [HSJUNGISME/murim](https://github.com/HSJUNGISME/murim)이다. 프로젝트 전용 인증과 noreply 작성자 정보를 유지한다. 민감정보 검사·의미 있는 commit·HEAD 대조를 거쳐 동기화하며 배포 연결은 별도 작업이다. Pretendard 고지는 [OFL](public/fonts/OFL.txt)에 있다.

P1.4D에서는 현재 거점의 자유 행동→사연 또는 알려진 다른 기회에서 새 이야기를 찾는다. 청성은 남겨 둘 빈자리에서 가르침과 실제 심법 전수, 성도는 검을 내려놓는 까닭/돌아올 품삯과 동행·생업, 기존 인수 갈등 뒤에는 두 번 묶인 매듭으로 이어진다. 인물이 바쁘면 실제 시간이 지난 뒤 다시 만날 수 있다. 무공12종 중6종은 설정 전용이며 미개방 표시를 따른다. 1대1 무학공방·편성/초식·제한 창안/전승을 사용할 수 있다. 나머지6무공은 미개방이다. 아트워크는 기존15이미지/22표시 조건을 유지하며 미연결158개는 개별 후속 후보로 관리한다.


이미지 증분 등록은 [ASSET_REGISTRY의 Artwork v1.1 운영 절차](ASSET_REGISTRY.md#artwork-v11)를 따른다. `npm run assets:discover`, `assets:import`, `assets:sync`, `assets:verify`로 관리하며 inbox 없는 checkout도 `npm run assets:verify -- --public`으로 배포본을 검증한다. 전체 개별 활용 후보/현재 바인딩은 [매핑 보고서](docs/artwork/MAPPING_REPORT.md)에 구분한다.


UI/UX V3는 강호·인물·인연·무학·천하·기록·시스템의7탐색과 화면별 작업 공간을 제공한다. 대화/공방 중 다른 메뉴를 살펴본 뒤 돌아갈 수 있으며 조회·카드 선택은 시간을 쓰지 않는다. 공방의 초식은 선택 후 ‘펼친다’로 실제 실행하고 기본행동은 바로 실행한다. 시작 화면의 기존 저장 관리도 사용할 수 있다. P2.3 천명/난이도/철인·확장 생성과 P2.4 조직/경제는 다음 개발 범위다.
