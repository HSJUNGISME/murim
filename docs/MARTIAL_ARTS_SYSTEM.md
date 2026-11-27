# MARTIAL ARTS SYSTEM — P1.4D

무공/초식 설정은 DRAFT, 카탈로그12종 데이터는 IMPLEMENTED다. 기존4종과 추가2종은 실제 전수/누적 수련, 나머지6종은 설정 등록이다. 카드공방의 CANON 방향/PLANNED 구현은 [CARD_COMBAT_SYSTEM](CARD_COMBAT_SYSTEM.md), 현재 판정/내공/돌파는 [TRPG_RULEBOOK](TRPG_RULEBOOK.md)을 따른다. Q03/Q05를 변경하지 않는다.

무공 등급과 숙련은 별개다. 미습득·입문·소성·대성·원숙·완성은 세계관 숙련 단계다. 현재 저장값은 누적 수련일이며 이를 임의로 여섯 단계에 매핑하지 않는다. 기초토납만 기존7일 maxQi+1 효과를 가진다. 추가 심법에 같은 효과를 복제하지 않는다. 선택 초식의 상세 피해/사거리/상성은 아직 없다.

## 기초토납 · breathing

| 항목 | 설정/구현 |
|---|---|
| lineage | 무소속의 입문 호흡 |
| grade | 범급 |
| origin | 사천의 현재 인물과 직업 환경에 연결한 MURIM 독자 설정. 역사적 정본은 DRAFT. |
| principle | 기운을 억지로 끌어올리지 않고 날숨을 고르게 잇는다. |
| teacher | han_seok |
| requirements | 실제 전수자와 같은 거점·생존·의사 확인 |
| practice | 매일 같은 시각에 숨 길이를 확인한다. |
| tactics | 기초 체력과 호흡의 반복에 적합하다. |
| strength | 자기 몸과 동료의 간격을 확인하는 반복 학습에 적합하다. |
| limits | 폭발적인 내공 운용을 제공하지 않는다. |
| compatibility | 다른 무공과 병행 수련 가능. 상세 상성·중첩 보정은 구현하지 않는다. |
| ccg | 무공 세트와 초식 ID를 향후 카드에 연결. 활성 조건·비용·덱 구성·수치는 DRAFT/PLANNED. |
| 숙련 목표 | 미습득→입문→소성→대성→원숙→완성 |
| 대표 초식(카드 미구현) | 정식 (`breathing_1`), 환식 (`breathing_2`) |
| 실제 실행 | 전수·수련 가능(조건 재검사) |

## 평산권 · fist

| 항목 | 설정/구현 |
|---|---|
| lineage | 진무결이 전하는 기초 권리 |
| grade | 범급 |
| origin | 사천의 현재 인물과 직업 환경에 연결한 MURIM 독자 설정. 역사적 정본은 DRAFT. |
| principle | 낮춘 중심을 손끝보다 먼저 옮긴다. |
| teacher | jin_mugyeol |
| requirements | 실제 전수자와 같은 거점·생존·의사 확인 |
| practice | 서고 물러서는 사이에 허리의 힘을 확인한다. |
| tactics | 짧은 거리의 중심 유지가 장점이다. |
| strength | 자기 몸과 동료의 간격을 확인하는 반복 학습에 적합하다. |
| limits | 맨손·무기 상성은 미구현. |
| compatibility | 다른 무공과 병행 수련 가능. 상세 상성·중첩 보정은 구현하지 않는다. |
| ccg | 무공 세트와 초식 ID를 향후 카드에 연결. 활성 조건·비용·덱 구성·수치는 DRAFT/PLANNED. |
| 숙련 목표 | 미습득→입문→소성→대성→원숙→완성 |
| 대표 초식(카드 미구현) | 평산 (`fist_1`), 귀근 (`fist_2`) |
| 실제 실행 | 전수·수련 가능(조건 재검사) |

## 산문보 · steps

| 항목 | 설정/구현 |
|---|---|
| lineage | 청성 산문 기초 |
| grade | 범급 |
| origin | 사천의 현재 인물과 직업 환경에 연결한 MURIM 독자 설정. 역사적 정본은 DRAFT. |
| principle | 경사와 몸의 기울기를 함께 바꾼다. |
| teacher | qing_mu |
| requirements | 실제 전수자와 같은 거점·생존·의사 확인 |
| practice | 돌계단과 평지에서 서로 다른 보폭을 확인한다. |
| tactics | 산길의 중심 이동을 이해하는 보법이다. |
| strength | 자기 몸과 동료의 간격을 확인하는 반복 학습에 적합하다. |
| limits | 지형별 회피 수치나 이동 할인은 미구현. |
| compatibility | 다른 무공과 병행 수련 가능. 상세 상성·중첩 보정은 구현하지 않는다. |
| ccg | 무공 세트와 초식 ID를 향후 카드에 연결. 활성 조건·비용·덱 구성·수치는 DRAFT/PLANNED. |
| 숙련 목표 | 미습득→입문→소성→대성→원숙→완성 |
| 대표 초식(카드 미구현) | 등계 (`steps_1`), 회계 (`steps_2`) |
| 실제 실행 | 전수·수련 가능(조건 재검사) |

## 청풍검 · sword

| 항목 | 설정/구현 |
|---|---|
| lineage | 청성 기초 검맥 |
| grade | 하급 |
| origin | 사천의 현재 인물과 직업 환경에 연결한 MURIM 독자 설정. 역사적 정본은 DRAFT. |
| principle | 힘이 끊기는 곳에서 검로를 다시 잇는다. |
| teacher | qing_mu |
| requirements | 실제 전수자와 같은 거점·생존·의사 확인 |
| practice | 빈 검로와 되돌림을 천천히 반복한다. |
| tactics | 기초 거리 감각과 회수 동작을 강조한다. |
| strength | 자기 몸과 동료의 간격을 확인하는 반복 학습에 적합하다. |
| limits | 검기와 상세 무기 사거리는 미구현. |
| compatibility | 다른 무공과 병행 수련 가능. 상세 상성·중첩 보정은 구현하지 않는다. |
| ccg | 무공 세트와 초식 ID를 향후 카드에 연결. 활성 조건·비용·덱 구성·수치는 DRAFT/PLANNED. |
| 숙련 목표 | 미습득→입문→소성→대성→원숙→완성 |
| 대표 초식(카드 미구현) | 청풍인 (`sword_1`), 회풍 (`sword_2`) |
| 실제 실행 | 전수·수련 가능(조건 재검사) |

## 청성심법 · qing_breath

| 항목 | 설정/구현 |
|---|---|
| lineage | 청성 기초 전수 |
| grade | 하급 |
| origin | 사천의 현재 인물과 직업 환경에 연결한 MURIM 독자 설정. 역사적 정본은 DRAFT. |
| principle | 멈출 때와 움직일 때 같은 호흡을 유지한다. |
| teacher | qing_mu |
| requirements | 실제 전수자와 같은 거점·생존·의사 확인 및 qing_legacy 해결 기억 |
| practice | 청무가 보폭과 호흡을 번갈아 확인한다. |
| tactics | 보법과 심법의 박자를 맞추는 수련이다. |
| strength | 자기 몸과 동료의 간격을 확인하는 반복 학습에 적합하다. |
| limits | 현재 추가 내공 보너스나 돌파 대체 효과 없음. |
| compatibility | 다른 무공과 병행 수련 가능. 상세 상성·중첩 보정은 구현하지 않는다. |
| ccg | 무공 세트와 초식 ID를 향후 카드에 연결. 활성 조건·비용·덱 구성·수치는 DRAFT/PLANNED. |
| 숙련 목표 | 미습득→입문→소성→대성→원숙→완성 |
| 대표 초식(카드 미구현) | 송정 (`qing_breath_1`), 계류 (`qing_breath_2`) |
| 실제 실행 | 전수·수련 가능(조건 재검사) |

## 낙매검법 · plum_sword

| 항목 | 설정/구현 |
|---|---|
| lineage | 방문 무인 전수 가안 |
| grade | 하급 |
| origin | 사천의 현재 인물과 직업 환경에 연결한 MURIM 독자 설정. 역사적 정본은 DRAFT. |
| principle | 멈춘 검끝과 움직이는 발을 엇갈리게 한다. |
| teacher | jin_mugyeol |
| requirements | 실제 전수자와 같은 거점·생존·의사 확인 |
| practice | 정지한 자세에서 검의 시작점을 바꿔 본다. |
| tactics | 상대의 성급한 추격을 되돌리는 검로다. |
| strength | 자기 몸과 동료의 간격을 확인하는 반복 학습에 적합하다. |
| limits | 원작의 고유 검법이 아닌 자체 가칭. 실제 전수/카드 효과 미개방. |
| compatibility | 다른 무공과 병행 수련 가능. 상세 상성·중첩 보정은 구현하지 않는다. |
| ccg | 무공 세트와 초식 ID를 향후 카드에 연결. 활성 조건·비용·덱 구성·수치는 DRAFT/PLANNED. |
| 숙련 목표 | 미습득→입문→소성→대성→원숙→완성 |
| 대표 초식(카드 미구현) | 낙편 (`plum_sword_1`), 여향 (`plum_sword_2`) |
| 실제 실행 | 설정 전용·미개방 |

## 당가운기법 · tang_breath

| 항목 | 설정/구현 |
|---|---|
| lineage | 당가 기초 운기 가안 |
| grade | 하급 |
| origin | 사천의 현재 인물과 직업 환경에 연결한 MURIM 독자 설정. 역사적 정본은 DRAFT. |
| principle | 호흡의 작은 끊김으로 손끝의 흔들림을 살핀다. |
| teacher | tang_soyeon |
| requirements | 실제 전수자와 같은 거점·생존·의사 확인 |
| practice | 세밀한 손일 사이에 호흡을 일정하게 둔다. |
| tactics | 정밀한 손기술과 연결하는 수련이다. |
| strength | 자기 몸과 동료의 간격을 확인하는 반복 학습에 적합하다. |
| limits | 독공·경맥·세부 운기 효과 미구현. |
| compatibility | 다른 무공과 병행 수련 가능. 상세 상성·중첩 보정은 구현하지 않는다. |
| ccg | 무공 세트와 초식 ID를 향후 카드에 연결. 활성 조건·비용·덱 구성·수치는 DRAFT/PLANNED. |
| 숙련 목표 | 미습득→입문→소성→대성→원숙→완성 |
| 대표 초식(카드 미구현) | 분류 (`tang_breath_1`), 합류 (`tang_breath_2`) |
| 실제 실행 | 설정 전용·미개방 |

## 세류보 · willow_step

| 항목 | 설정/구현 |
|---|---|
| lineage | 당가 신법 가안 |
| grade | 하급 |
| origin | 사천의 현재 인물과 직업 환경에 연결한 MURIM 독자 설정. 역사적 정본은 DRAFT. |
| principle | 상대의 선을 끊지 않고 몸을 옆으로 뺀다. |
| teacher | tang_soyeon |
| requirements | 실제 전수자와 같은 거점·생존·의사 확인 |
| practice | 좁은 표식 사이를 비껴 걷는다. |
| tactics | 좁은 곳에서의 방향 전환을 지향한다. |
| strength | 자기 몸과 동료의 간격을 확인하는 반복 학습에 적합하다. |
| limits | 반격/회피 활성 조건은 P2.2 DRAFT. |
| compatibility | 다른 무공과 병행 수련 가능. 상세 상성·중첩 보정은 구현하지 않는다. |
| ccg | 무공 세트와 초식 ID를 향후 카드에 연결. 활성 조건·비용·덱 구성·수치는 DRAFT/PLANNED. |
| 숙련 목표 | 미습득→입문→소성→대성→원숙→완성 |
| 대표 초식(카드 미구현) | 유영 (`willow_step_1`), 세류 (`willow_step_2`) |
| 실제 실행 | 설정 전용·미개방 |

## 소매암기술 · sleeve_art

| 항목 | 설정/구현 |
|---|---|
| lineage | 당가 암기 기초 가안 |
| grade | 하급 |
| origin | 사천의 현재 인물과 직업 환경에 연결한 MURIM 독자 설정. 역사적 정본은 DRAFT. |
| principle | 보이는 손과 발사 순간을 다르게 둔다. |
| teacher | tang_soyeon |
| requirements | 실제 전수자와 같은 거점·생존·의사 확인 |
| practice | 안전한 표적에서 손의 회수부터 반복한다. |
| tactics | 짧은 노출로 전술 목적을 감추는 기술이다. |
| strength | 자기 몸과 동료의 간격을 확인하는 반복 학습에 적합하다. |
| limits | 암기/독 재고·무기 사용 엔진 미구현, 실제 사용 금지. |
| compatibility | 다른 무공과 병행 수련 가능. 상세 상성·중첩 보정은 구현하지 않는다. |
| ccg | 무공 세트와 초식 ID를 향후 카드에 연결. 활성 조건·비용·덱 구성·수치는 DRAFT/PLANNED. |
| 숙련 목표 | 미습득→입문→소성→대성→원숙→완성 |
| 대표 초식(카드 미구현) | 장침 (`sleeve_art_1`), 은수 (`sleeve_art_2`) |
| 실제 실행 | 설정 전용·미개방 |

## 벽독심법 · detox_breath

| 항목 | 설정/구현 |
|---|---|
| lineage | 당가 의약 기초 가안 |
| grade | 하급 |
| origin | 사천의 현재 인물과 직업 환경에 연결한 MURIM 독자 설정. 역사적 정본은 DRAFT. |
| principle | 몸의 이상을 조기에 살피고 호흡을 낮춘다. |
| teacher | tang_soyeon |
| requirements | 실제 전수자와 같은 거점·생존·의사 확인 |
| practice | 의학적 관찰과 휴식을 함께 익힌다. |
| tactics | 몸 상태를 살피는 보조 수련을 지향한다. |
| strength | 자기 몸과 동료의 간격을 확인하는 반복 학습에 적합하다. |
| limits | 이름만으로 해독/내독/내상 치료 효과를 부여하지 않는다. |
| compatibility | 다른 무공과 병행 수련 가능. 상세 상성·중첩 보정은 구현하지 않는다. |
| ccg | 무공 세트와 초식 ID를 향후 카드에 연결. 활성 조건·비용·덱 구성·수치는 DRAFT/PLANNED. |
| 숙련 목표 | 미습득→입문→소성→대성→원숙→완성 |
| 대표 초식(카드 미구현) | 식미 (`detox_breath_1`), 정맥 (`detox_breath_2`) |
| 실제 실행 | 설정 전용·미개방 |

## 표국도법 · escort_blade

| 항목 | 설정/구현 |
|---|---|
| lineage | 성도 표사들의 기초 도리 |
| grade | 하급 |
| origin | 사천의 현재 인물과 직업 환경에 연결한 MURIM 독자 설정. 역사적 정본은 DRAFT. |
| principle | 동료의 발과 퇴로를 먼저 남긴다. |
| teacher | seo_yeon |
| requirements | 실제 전수자와 같은 거점·생존·의사 확인 및 seo_choice 해결 기억 |
| practice | 동행의 간격을 맞추며 들고 거두기를 반복한다. |
| tactics | 호송/보호 목적에 맞는 절제된 도로다. |
| strength | 자기 몸과 동료의 간격을 확인하는 반복 학습에 적합하다. |
| limits | 현재 수련 기록만 지원. 보호 카드·무기 효과는 PLANNED. |
| compatibility | 다른 무공과 병행 수련 가능. 상세 상성·중첩 보정은 구현하지 않는다. |
| ccg | 무공 세트와 초식 ID를 향후 카드에 연결. 활성 조건·비용·덱 구성·수치는 DRAFT/PLANNED. |
| 숙련 목표 | 미습득→입문→소성→대성→원숙→완성 |
| 대표 초식(카드 미구현) | 개로 (`escort_blade_1`), 호행 (`escort_blade_2`) |
| 실제 실행 | 전수·수련 가능(조건 재검사) |

## 강호호신술 · road_guard

| 항목 | 설정/구현 |
|---|---|
| lineage | 강호 직업인의 호신 가안 |
| grade | 범급 |
| origin | 사천의 현재 인물과 직업 환경에 연결한 MURIM 독자 설정. 역사적 정본은 DRAFT. |
| principle | 완승보다 물러날 한 걸음을 남긴다. |
| teacher | seo_yeon |
| requirements | 실제 전수자와 같은 거점·생존·의사 확인 |
| practice | 시선과 간격을 확인하고 등을 보이지 않고 물러난다. |
| tactics | 회피와 이탈을 함께 생각하는 외공이다. |
| strength | 자기 몸과 동료의 간격을 확인하는 반복 학습에 적합하다. |
| limits | 상세 방어 수치·상시 보호 효과 미구현. |
| compatibility | 다른 무공과 병행 수련 가능. 상세 상성·중첩 보정은 구현하지 않는다. |
| ccg | 무공 세트와 초식 ID를 향후 카드에 연결. 활성 조건·비용·덱 구성·수치는 DRAFT/PLANNED. |
| 숙련 목표 | 미습득→입문→소성→대성→원숙→완성 |
| 대표 초식(카드 미구현) | 유간 (`road_guard_1`), 퇴로 (`road_guard_2`) |
| 실제 실행 | 설정 전용·미개방 |

## 추가 전수의 실제 조건

`qing_breath`는 청무와 qing_legacy, `escort_blade`는 서연과 seo_choice를 실제 resolved로 마치고 결과를 인지해야 한다. 전수자의 생존/거점/관계에 따른 의사를 확인하고 별도1일의 공통 learn을 거친다. 수련은 기존1/7/30/90일을 사용한다. 이름만 보고 독/내상/무기/호위 버프가 작동한다고 서술하지 않는다.
