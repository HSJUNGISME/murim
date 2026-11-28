# FACTION RELATIONS

Version 1.0 | WORLD & LORE | DRAFT | 신규 구현 NOT RUN

기준: W04 CHARACTER_PROFILES_ALL_100.md, CHARACTER_INDEX.md, W05 FACTION_INDEX.md·MARTIAL_LINEAGE.md·REGIONAL_NARRATIVE_FOUNDATION.md. GitHub 기준은 이전 W05 확인값 1e0aa839a437baf9b62d7745b655e9693ba1f953이며 이번 원격 재조회 없음. 신규 사실·수치·코드 확정 없음.

42개 분류 전체를 강제 관계 행렬로 만들지 않는다. 아래는 지역별 갈등 및 협력의 후보이며 실제 동맹·적대·전쟁·공모가 아니다. 연합/지역 범주의 소속 조직 전체에 일괄 적용하지 않는다. 계약 당사자의 권한, 자원, 실제 사건, 인지, 의사, 시간과 만료를 확인한 후 개별 edge를 생성한다.

| A | B | 접점 | 성립 근거 |
|---|---|---|---|
| 사천당가 (`tang`) | 성도 약방 (`clinic_chengdu`) | 약재·진료 | 지원 조건 및 실제 재고 |
| 청성 (`qingcheng`) | 성도 표국 (`escort_chengdu`) | 산길 통행·호송 | 실제 운송 요청 |
| 무림맹 (`alliance`) | 소림 (`shaolin`) | 구휼·파견 | 회합 결정과 자원 |
| 무림맹 (`alliance`) | 남궁세가 (`namgung`) | 대표·정치 | 실제 위임 및 동의 |
| 화산 (`huashan`) | 종남 (`zhongnan`) | 무학 교류 | 공개된 전승 기록과 합의 |
| 녹림 (`forest`) | 화산 (`huashan`) | 산길·병기 | 실제 주문과 운송 |
| 모용세가 (`murong`) | 강남 직물 상단 (`merchant_textile`) | 영입·판로 | 자발적 거래 |
| 강남 대형 상단 (`merchant_jiangnan`) | 강남 직물 상단 (`merchant_textile`) | 납품·품삯 | 계약·정산 |
| 무당 (`wudang`) | 양양 흑도 방파 (`black_xiangyang`) | 지역 호위·후원 | 구체적 당사자와 사건 |
| 천마신교 (`heaven_cult`) | 서역 교역로 무력 집단 (`western_guard`) | 교역·환자 이동 | 계약·통행 및 실제 피해 |
| 하북팽가 (`peng`) | 황실·관부 (`court`) | 조사·세가 권한 | 관부 권한 및 증언 |
| 장강수로채 (`waterway`) | 혈교 (`blood_cult`) | 구호·교리 | 실제 지원 요청 |
| 산동 지역 표국 (`escort_shandong`) | 군부 (`military`) | 군량 운송 | 공급·호위 계약 |
| 운남 독립 마도 문파 (`ind_yunnan`) | 남만 지역 공동체 (`southern_network`) | 약재·치료 | 접근 권한과 실제 공급 |
| 북해빙궁 (`ice_palace`) | 북방 기마 집단 (`frontier_riders`) | 겨울 자원 | 실제 경계·자원 요구 |
| 감숙 독립 마도 문파 (`ind_gansu`) | 공동 (`kongtong`) | 교역·정착 | 실제 교섭 및 독립성 |
| 하남 곡물 상단 (`merchant_grain`) | 강남 대형 상단 (`merchant_jiangnan`) | 지역간 공급 | 운송로·가격·계약 |
| 성도 표국 (`escort_chengdu`) | 산동 지역 표국 (`escort_shandong`) | 장거리 표행 | 이동·연락·계약 |
