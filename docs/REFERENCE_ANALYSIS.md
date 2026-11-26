# P1.1 참고 분석

이 문서는 공개 자료에서 확인한 설계 개념과 MURIM의 적용 범위를 구분한다. 작품의 텍스트·시각 자료·소스 코드를 복제하지 않는다.

## Wildermyth — 역할 배정과 점수

[Wildermyth의 Story Inputs and Outputs](https://www.wildermyth.com/wiki/Story_Inputs_and_Outputs)는 현장 인물, 성격·관계 등에 맞는 필수 역할과 역할 배정 순서를 설명한다. [Targets and Scoring Guide](https://wildermyth.com/wiki/Targets_and_Scoring_Guide)는 필수 조건을 통과한 후보 중 점수로 역할을 고르는 방식을 설명한다.

MURIM 적용: 고유 인물 사건은 고정 ID를 사용하고, 도움을 부탁할 인물은 생존·위치·직업·재고로 걸러 재고와 관계 점수로 정렬한다. 동점은 ID의 코드 포인트 순서다. 새 서신 사건에서는 앞에서 배정한 역할과의 관계도 검사한다. 필수 역할들이 같은 인물을 놓고 겹치면 이전 배정을 되돌려 다시 시도하고, 여러 적격 조합은 저장된 RNG와 안정적인 후보 순서로 결정한다.

## Fallen London — 조건형 이야기 조각

[Failbetter Games의 Echo Bazaar 서사 구조 설명](https://www.failbettergames.com/news/echo-bazaar-narrative-structures-part-two)은 플레이어의 상태인 qualities가 개별 storylet과 선택을 열고, 결과가 이후 상태와 이야기 연결을 바꾸는 방식을 설명한다.

MURIM 적용: 사건 템플릿의 생존·위치·기억·관계·시계 조건과 반복 제한을 검사한다. 실제 요청을 안 플레이어에게만 약초 발송·치료·의뢰·거절을 제시하고, 선택 실행 시 엔진이 조건을 다시 검사한다. 숨은 관계 수치와 조건 자체는 projection에 포함하지 않는다. 성도의 ‘이곳의 사연’ 역시 현장 인물과 배역 조건을 만족한 초대만 표시한다.

## Citizen Sleeper — 시계와 결과의 압력

[개발자 Gareth Damian Martin의 인터뷰](https://www.gamedeveloper.com/business/how-citizen-sleeper-was-inspired-by-tabletop-rpgs-and-gig-work)는 탁상 RPG에서 차용한 시계와 대가가 따르는 결과가 긴장과 이야기의 변화를 만드는 역할을 설명한다.

MURIM 적용: 신뢰·가문 압력·지원 진행도는 시간과 교류·도착으로 바뀌고, 인물의 자원과 목표·관계·기억과 함께 진로 점수에 영향을 준다. 수치는 NPC 내부 상태이며 새 서신 사건마다 별도의 진행도를 저장한다. 첫 수신의 효과가 다음 발송의 문턱을 채운다. Citizen Sleeper의 주사위 체계를 이식하지 않고 MURIM의 D20 경계를 유지한다.
