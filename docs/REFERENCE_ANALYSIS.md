# REFERENCE ANALYSIS v1.1

## P2.2 게임 디자인 공개 자료 확인 (2026-11-28)

| 실제 확인한 공개 근거 | 확인 범위 | MURIM의 독자 적용/제안 |
|---|---|---|
| [Library of Ruina 공식 상점](https://store.steampowered.com/app/1256670/Library_Of_Ruina/) | 공식 검색 발췌의 카드/주사위 전투 소개. 직접 재열람은 연령 확인 화면으로 제한되어 전체 세부 규칙 미검증 | 카드간 공방을 선택→판정→다음 상태의 합으로 해석. 원작 주사위/카드 효과/수치 복제 없음 |
| [Card Hunter 공식 플레이 가이드](https://www.cardhunter.com/how-to-play-card-hunter/) | 장비/편성에 따른 대처, 거리/이동·피해 카드와 기본 이동 접근을 설명 | 실제 소유 도구·거리 조건, 카드 밖 기본행동, 목적별 편성. 격자/장비 카드 드로우를 복제하지 않음 |
| [Griftlands 공식 상점](https://store.steampowered.com/app/601840/Griftlands/) | 싸움/협상과 선택·관계/덱을 연결한다고 소개 | 비무/생사결 중 협상·이탈, 실제 Fact/관계·후속 사연 연결. 원작 협상 카드 규칙은 구현하지 않음 |
| [The Scroll of Taiwu 공식 상점](https://store.steampowered.com/app/838350/The_Scroll_Of_Taiwu/) | 무학 조합/내공·길고 짧은 무기의 간격과 NPC 생애/전승을 소개 | 거리0~2·운용/내공·실제 전승자/계보를 생애와 연결. 부위별 타격·무기/문파 전체 체계는 미구현 |

원작 전체 플레이나 수치 분석을 완료했다고 주장하지 않는다. MURIM의 D20·기존 경지 gate·관측 경계와 bounded 효과를 유지한다. 표의 적용은 설계자의 독자 제안/구현이며 원작 원고/카드/이미지/소스를 재배포하지 않았다.

W&L MARTIAL_ARTS_LIBRARY의 기존6무공/12초식 ID·원리를 대조했다. CHARACTER_MARTIAL_ASSIGNMENT의 청무 초절정 등 상위 경지와 추가 무학은 저작 후보로 보존하고 실제 경지/비활성6종을 일괄 변경하지 않았다. 신규 효과 원고는 MURIM용으로 작성했다.


외부 개념의 출처·확인 범위와 MURIM의 자체 설계를 분리한다. 원고·아트·코드·판정 규칙을 복제하지 않는다. 2026-11-27 문서 감사에서 접근한 결과를 기록한다. 엔진 계약은 EVENT_DESIGN/NPC_AUTONOMY가 기준이다.

## Wildermyth — 배역과 후보 평가

기존 P1.1 문서는 공식 호스팅 위키의 [Story Inputs and Outputs](https://www.wildermyth.com/wiki/Story_Inputs_and_Outputs)와 [Targets and Scoring Guide](https://wildermyth.com/wiki/Targets_and_Scoring_Guide)를 역할 입력·후보 점수 설계의 참고로 기록했다. 이번 재조회는 두 페이지 모두 timeout으로 원문을 재확인하지 못했다(**검증 NOT RUN: 재확인 불가**). 따라서 정확한 배역 탐색 알고리즘을 새로 검증했다고 하지 않는다. 링크와 과거 참고 이력은 보존한다.

MURIM 자체 적용은 생존·위치·재고·지식·관계 필터, 복수 역할의 중복 배제·되돌림 탐색, 안정 후보 순서와 seeded 조합 선택이다. 이는 현재 correspondence.ts와 테스트에서 직접 확인했다. 고정 인물 전용 아크와 범용 역할을 구분하며 후보 부재는 비발생으로 처리한다.

## Fallen London — 조건형 Storylet

Failbetter Games의 [Echo Bazaar 서사 구조 설명, 2010-03-03](https://www.failbettergames.com/news/echo-bazaar-narrative-structures-part-two)을 이번 감사에서 직접 읽었다(**확인 PASS**). 인물의 qualities가 이야기/선택 접근을 조절하고 진행·한 번 본 장면의 제외 등으로 연결을 만드는 개념을 참고한다.

MURIM은 생존·장소·인지한 요청·기억·관계·시계·반복 제한으로 후보를 선별하고 실행 때 재검사한다. 알려지지 않은 선택과 내부 관계 수치는 projection에 내보내지 않는다. 현재 코드의 두 해석기를 단일 완성 Storylet 저작 도구로 오인하지 않는다.

## Citizen Sleeper — 시간과 일상의 압력

Game Developer의 [Gareth Damian Martin 인터뷰, 2023-03-14](https://www.gamedeveloper.com/business/how-citizen-sleeper-was-inspired-by-tabletop-rpgs-and-gig-work)를 직접 읽었다(**확인 PASS**). 인터뷰는 탁상 RPG 영향과 노동·자원·일상의 압력을 뒷받침한다. 이 페이지에서 clock의 구체 알고리즘은 확인하지 못했다. 종전 문서가 이 인터뷰로 세부 시계 규칙까지 입증한 표현은 정정하며, 정확한 Event Clock 레퍼런스는 추가 원전 확인이 필요하다(**해당 세부 검증 NOT RUN**).

MURIM의 trust/pressure/support 및 원고별 진행도는 현재 구현에서 직접 확인했다. 행동·시간·수신 효과가 진행을 바꾸고 다음 단계 문턱을 연다. 기한은 세계 시간에 따르며 결과는 자원·목표·관계·인지 사실과 함께 결정한다. 이 결합은 MURIM 자체 구현의 설명이며 Citizen Sleeper의 동일 구현이라는 주장이 아니다. MURIM의 D20·경지 gate를 유지한다.

## 참고의 한계

Utility 가중치·6일 일정·자동 원고 간격·콘텐츠 제작 비율은 외부 작품이 보증하는 값이 아닌 MURIM의 DRAFT다. 개념을 참고한 사실과 외부 원문의 최신 확인 여부를 구분하고, 콘텐츠나 상표 사용 권한을 추론하지 않는다. P3 AI는 독립 권한·정보 검증 이후 설계한다.

## 최초 명세의 설계 참고 이력 — 보존

기존 PROJECT_SPEC에는 80억 분의1(생애/반복 플레이), 활협전(인간 군상·관계·분기), Ironsworn(솔로TRPG·실패 결과), Crusader Kings III(관계·혈연·세력), Kenshi/RimWorld(독립 세계·창발), Choice of Games(텍스트 선택 경험)를 방향 참고로 기록했다. 이 항목은 [원문 명세](archive/PROJECT_SPEC_v1.0_snapshot.md)의 설계 이력이며 이번에 해당 작품의 코드·최신 자료·구체 알고리즘을 새로 검증한 결과가 아니다. 내부 구현을 추정하거나 고유 콘텐츠 이용 권한을 부여하지 않는다.

## P1.4A TRPG 재설계 참고 (2026-11-27)

[Dungeon World Fronts](https://www.dwsrd.org/gm/fronts.html)는 연결된 위험·전조·진행 결과를 준비하는 구조, [GM 절차](https://www.dwsrd.org/gm/)는 규칙과 상황에 맞는 개입으로 이야기를 잇는 개념을 제공한다. 두 원문을 직접 확인했다. MURIM은 이를 계층적 갈등·기한/징후·실제 조건의 장면 선정으로 해석한다. 정해진 결말을 강제하거나 핵심 인물을 보호하는 도구로 쓰지 않는다.

[Blades Action Roll](https://bladesinthedark.com/action-roll)에서는 목적을 분명히 하고 불확실성이 있을 때만 판정한다. [Position & Effect](https://bladesinthedark.com/setting-position-effect)는 위험과 달성 범위를 구분하며 [Progress Clocks](https://bladesinthedark.com/progress-clocks)는 방법 대신 장애의 진척/접근 위험을 추적한다. 세 원문을 확인했다. MURIM은 선택 전 비용·위험/기대 효과, 다중 접근과 내부 진행도를 참고했다. 해당 작품의 주사위 풀·position 수치 체계를 이식하지 않고 기존 D20·상대 의사 공식을 유지한다.

[Ironsworn의 제작사 설명](https://tomkinpress.com/pages/ironsworn)에서 개인의 약속이 목표/도전을 연결하고 Oracle이 솔로 진행의 단서를 제공하는 개념을 확인했다. MURIM은 자발적인 부담·거절과 다음 상황 발견을 참고한다. Oracle로 기존 사실을 다시 뽑지 않는다. [공식 규칙 다운로드](https://tomkinpress.com/products/ironsworn-digital-edition-rulebook)도 확인했으나 연결된 요약 PDF는 도구에서 접근 실패했다. Progress의 세부 수치/표 원문까지 재검증하거나 구현했다고 주장하지 않는다. 현재 진척은 MURIM 자체 DRAFT 모델이다.

[Fate의 공식 Challenges/Contests/Conflicts](https://fate-srd.com/fate-core/challenges-contests-conflicts)는 복잡한 과제·경쟁·직접 위해를 구분해 장면의 해상도를 달리하는 기준으로 확인했다. MURIM은 복수 증언의 인수 과제와 기존 간략 충돌을 구분하며 전체 Contest/고급전투를 완성한 것으로 표시하지 않는다.

모든 적용은 개념 수준이다. 외부 작품의 고유 세계관·원고·사건·코드·아트를 복사하지 않았고 프로젝트 라이선스를 새로 부여하지 않는다. 현 캠페인의 이름·갈등 원인·기간·가격·진척은 P14A-04의 DRAFT다.


## UI/UX V3 필요한 화면 구조 확인 (2026-11-29)

[Card Hunter 공식 가이드](https://www.cardhunter.com/how-to-play-card-hunter/)와 공개 [화면 안내](https://d2t0lbtko8zaws.cloudfront.net/wp-content/uploads/2015/08/screen-layout2.jpg)를 직접 확인했다. 상태/상대·중앙 상황·자기 선택/기본 이동·별도 기록의 위계를 볼 수 있다. MURIM은 공방에서 현재 상태·유효 초식/기본행동·직전 실제 결과·접은 이전 합을 구분하는 자체 구조에 적용한다. 원작의 보드/목재·장식·카드 원고/이미지/규칙을 복사하지 않는다.

[CK3 공식 상점 소개/갤러리](https://store.steampowered.com/app/1158310/Crusader_Kings_III/)와 인물 홍보 이미지는 확인했지만 이번 추가 브라우저 갤러리에서 UI 스크린샷 요소를 찾지 못했다. 실제 캐릭터/가족 UI 전수 확인은 NOT RUN이다. 인물 중심 생애·혈연이라는 기존 설계 방향/사용자 요청을 현재 실제 ID 기반 인물/가족 링크로 자체 구현하며 원작 내부 동작을 검증했다고 주장하지 않는다. [Disco Elysium 공식 상점](https://store.steampowered.com/app/632470/Disco_Elysium__The_Final_Cut/) 소개는 읽었으나 실제 대화 UI 조작은 이번 범위에서 미검증이다. 큰 초상·현재 발언/응답/기억의 분리는 MURIM의 자체 UI 제안/구현이다.

나머지 지정 레퍼런스는 위 최초/추가 설계 참고 이력과 기존 확인 범위를 재사용했다. 모든 작품을 구매/플레이하거나 최신 화면 전체를 비교했다고 집계하지 않는다. 이번에 읽은 원작 자료는 저장소 에셋으로 추가하지 않았다. V2의 긴 단일 본문·작은 초상·접힌 편성을 V3의 작업 공간/큰 대화 초상·독립 편성·조회/확정 분리로 개선했고, 구체 UI는 UI_DESIGN_SYSTEM이 정본이다.

## 사용자 제공 Risu 무협 패키지 · 2026-11-30

[두 첨부의 구조·충돌·선택 적용](references/RISU_WUXIA_ANALYSIS.md)과 [검사 수량/해시](references/risu-wuxia-audit.json)를 기록했다. 캐릭터 카드의 로어 계층/상황별 발언·물질적인 무학 서술을 참고하되 실제 상태/지식·기존 D20/경지와 표현 정책을 우선한다.5인 인사/기존 화제 개선·자기 몸 상태 서술, 회화풍 약방 배경1장을 실제 적용한다. 원본 지시문/자동화는 실행하지 않고 외부 세계관/고유 NPC를 MURIM의 확정 설정으로 승격하지 않는다. 사용자 권리 확인과 픽셀 비필수 결정은 ASSET_REGISTRY/ASSET-03에 남겼다.


## Dungeon Maker · 사용자 제공 카드의 구조 참고 (2026-11-30)

[구조 감사](references/dungeon-maker-structure.json). 원본 CHARX82,384,074bytes·894항목·이미지446(WebP438/PNG8)·저작 항목20·HTML70,683문자/표현 CSS35,309문자다. 원본은 로컬에서 데이터로만 읽었으며 module.risum·내장 지시/HTML/CSS를 실행하지 않았다. 압축 내부 이미지 SHA 동일 그룹1개가 있으며 시각·콘텐츠 전수 검수는 NOT RUN이다. 이미지/원고·소스 원본의 재배포권도 미확인이라 공개 저장소에 원본을 넣지 않는다.

참고한 비성적 개념은 **단계 상태의 지속 표시, 자원과 행동 비용의 연결, 공간/대상 선택, 명령 패널, 행동 즉시 정산과 일지, 회차 결과**다. MURIM에서는 실제 장/육성 기한·현재 인물 자원·현장/사건/소식·공통 Offer·공개 기록·장의 결산으로 대응한다. 원작의 AP·마력/길드 경계·영지/채무·건설/포로·강제 부활 규칙을 복제하지 않는다. 기존 시간/D20·NPC 의사·실제 지식·단일 생애를 대체하는 새 게임 상태는 없다. 성적 함정/성적 착취 콘텐츠와 이미지는 적용0이다. 사용자 범위 결정은 BOARD-01, 독립 구현의 정본은 UI_DESIGN_SYSTEM이다.
