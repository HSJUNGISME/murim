# REFERENCE ANALYSIS v1.1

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
