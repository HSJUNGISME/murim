# MURIM — Artwork Review v1.1

**검수일:** 2026-11-28 · **콘텐츠 상태:** REVIEW · **게임 구현:** 미검증

## 0. v1.1 변경 사항 — 전체 에셋 일반 분류

- 사용자의 결정에 따라 `hold/` 격리 구조를 폐지한다. 기존 HOLD 69개(Event 62, Portrait 7)는 일반 사건·인물 폴더에 편입하며 173개 전부 `usage_status=CANDIDATE`로 등록한다.
- 이전 판정은 `previous_review_status`에 보존하고 현재 검수 상태는 HOLD 대신 NEEDS_REVIEW를 사용한다. 검수 상태는 사용 제외 기준이 아니다. 기존 검수 의견, 연령·관계·사건 조건, 신원 검증 필요성 등은 그대로 유지한다.
- Event 124개는 기존 이미지 내용에 근거한 48개 유형 및 124개 고유 장면 키로 분류한다. 각 장면은 독립 에셋이며 `event_scene_key`는 실제 게임의 사건 ID가 아니다. 기존 CANON 사건을 새로 만들지 않는다.
- Map은 장소 유형별, Portrait는 인물 후보별로 분류한다. 미지정 초상은 `unassigned_male/`에 배치하며 임의로 신원을 확정하지 않는다.
- 개별 ZIP 내부는 `category/new_filename`, 통합 인수용 ZIP 내부는 `event/`, `map/`, `portrait/` 아래 동일 경로이다. Registry의 `archive_path`와 `inbox_relative_path`를 구분한다. 기존 ZIP 경로는 `previous_archive_path`에 보존한다.
- 파일명, asset_id, 이미지 설명, 기존 캐릭터·사건·장소 ID, 원본 및 출력 SHA-256은 변경하지 않았다. v1.0 WebP 파일을 그대로 복사했으며 재인코딩하지 않았다. v1.0 원본/산출물도 유지한다.
- v1.1은 기존 시각 검수 결과에 근거한 재패키징 및 Registry 갱신이다. 신규 원본 확대 시각 검수 또는 실제 런타임 매핑을 수행한 것은 아니다. 모든 에셋은 활용 후보이며 `auto_apply=false`는 기존 설정과 일치하는 상황에서만 등록하기 위한 보호 조건이다.

## 1. 작업 범위와 검증 결과

사용자가 첨부한 Event(1).zip, Map(2).zip, Portrait(1).zip의 모든 이미지 173개를 대상으로 시각적 분류 및 WebP 최적화를 수행했다. 별도로 첨부한 당소연 최초 원화는 스타일 기준 이미지로만 사용했으며, 게임 에셋 수량에 추가하지 않았다. W15 Visual Bible(v0.9) 및 W01–W14 WORLD & LORE Registry(v1.0)를 대조했다. 양쪽 신규 설정은 DRAFT이고 정본 승인 및 런타임 구현과 구별한다.

| 구분 | 원본 수 | 출력 수 | PNG 원본 합계 | WebP 합계 | 절감률 | APPROVED | CONDITIONAL | NEEDS_REVIEW |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| EVENT | 124 | 124 | 315.42 MB | 64.75 MB | 79.5% | 10 | 52 | 62 |
| MAP | 14 | 14 | 41.03 MB | 9.64 MB | 76.5% | 9 | 5 | 0 |
| PORTRAIT | 35 | 35 | 81.38 MB | 15.81 MB | 80.6% | 1 | 27 | 7 |
| TOTAL | 173 | 173 | 437.83 MB | 90.19 MB | 79.4% | 20 | 84 | 69 |

### 기술 검증

- PNG 173개 → WebP 173개. Quality=95, Method=4, 손실 압축. 기존 WebP 0개. 원본 ZIP은 수정·삭제하지 않았다.
- 출력 173개 전부 디코딩 성공, 원본과 가로·세로 해상도 동일, 알파 채널 값 및 ICC 프로파일 동일(없는 경우 없는 상태 유지). 리사이즈·크롭·색상 보정 없음.
- WebP 손실 압축에 따른 RGB 평균 절대 픽셀 오차는 이미지별 약 1.14~2.86/255이다. 픽셀 완전 동일을 의미하지 않는다.
- 전체 173개 파일명의 중복 없음. 원본 바이트 SHA-256 중복 없음. 세 ZIP의 CRC 및 Registry 출력 SHA-256 재검증 완료. v1.1에서는 기존 WebP 173개와 신규 WebP 173개의 SHA-256 동일 여부도 전수 확인했다.
- 원본 ZIP의 macOS 메타데이터 등 이미지가 아닌 항목은 에셋 출력 대상에서 제외했다. 원본에 존재하는 데이터는 원본 ZIP에 보존된다.
- 원본과 결과 파일 경로, 해상도, 용량, SHA-256, 분류, 검수 사유 및 매핑 정보는 CSV/JSON으로 제공한다. CSV는 UTF-8 BOM, JSON은 UTF-8.

### 검수 범위 및 한계

173개 전체를 최대 350×245 픽셀의 식별 번호가 붙은 컨택트시트로 육안 검토했다. 변환 시 전 이미지의 원본/출력 전체 픽셀을 디코딩하여 기술 검증했다. 그러나 손가락·발가락·동공·소품 접점 및 간판 글자 등의 원본 100% 확대 육안 검수는 전수 수행하지 않았다. 따라서 APPROVED도 시각적 사용 후보 판정일 뿐, 인체 오류가 전혀 없다는 보증 또는 사용자 승인·CANON 판정이 아니다. REWORK는 확실한 확대 검수 근거가 없어 별도 확정하지 않았다. 실제 저장소 및 최신 런타임 assets.json과는 대조하지 않았다.

## 2. MASTER REFERENCE — 당소연 최초 원화

- 기준 이미지 해상도: 1122×1402; SHA-256: `a3f5cb609c9429289632d0ee85c100711bac20fb87980058c79f8edde1b311c0`.
- 핵심 스타일: 짙은 청흑색 암부와 넓은 여백, 붉은 등불의 국소 광원, 옥색·미색 의복과 따뜻한 피부색의 제한 팔레트, 픽셀 질감의 명확한 색면 및 윤곽.
- 인체: 성인 캐릭터의 비례에 기반한 자연스러운 자세, 관절 연결과 손의 접점, 얼굴 윤곽 및 눈매의 일관성. 노출 정도나 특정 자세를 모든 인물에게 일률 적용하지 않는다. 미성년 캐릭터는 연령에 적합한 작업·성장·가족 장면 전용.
- 배경: 약방·등불·도구는 직업과 장소를 암시한다. 배경 삭제가 아닌 인물 실루엣을 돋보이게 하는 명암 및 디테일 위계가 중요하다.
- 기준 원화의 고유 얼굴과 외형을 다른 NPC에 복제하지 않는다. W15의 캐릭터별 직업·나이·복식 방향은 별도 유지한다.

## 3. Event 검수

전체적으로 통일된 무협 소재와 등불·달·산수·꽃나무의 반복 모티프가 확인된다. 다만 다수 장면은 원화보다 중간톤과 사실적 텍스처가 많고, 야간 장면에서도 전경·배경 전체가 고밀도로 묘사된다. e022/e072/e121/e122/e123은 암부·여백 중심의 원화 방향을 비교적 잘 유지한다. 산악·문파 원경은 장소 정보 전달을 위해 묘사 밀도가 높아도 별도 배경 계열로 인정했다.

사건의 감정·동기·법적 신분·게임 상태를 그림만 보고 확정하지 않기 위해 다음과 같이 재분류했다.

| ID | 기존 파일명 | 변경 파일명 | 이유 |
|---|---|---|---|
| e010 | 경지돌파_악인 | `event_cultivation_cliff_crimson_breakthrough.webp` | 붉은 달과 검붉은 기운 속 절벽 수련자 |
| e041 | 배신 | `event_captivity_night_prisoner_escort.webp` | 밤에 결박된 사람들을 무장 인물이 호송 |
| e047 | 불륜 | `event_relationship_pondside_secret_witness.webp` | 연못 건너편의 두 인물을 지켜보는 여성 |
| e059 | 암살 | `event_stealth_rooftop_surveillance.webp` | 지붕 위 인물이 맞은편 건물을 살핌 |
| e081 | 은 | `event_relationship_blossom_face_to_face.webp` | 꽃나무 아래 앉아 마주 보는 두 인물 |
| e083 | 은혜 | `event_care_courtyard_wound_dressing.webp` | 꽃나무 아래 부상자의 상처를 살피는 인물 |
| e095 | 정사 | `event_intimacy_bedchamber_moonlit_kiss.webp` | 달빛 침실에서 서로 입맞춤하는 인물들 |
| e096 | 정사_2 | `event_intimacy_bedchamber_close_embrace.webp` | 달빛 침실에서 서로 안고 있는 인물들 |
| e105 | 첩실 | `event_relationship_private_hall_kneeling_audience.webp` | 앉은 남성과 바닥에 무릎 꿇은 여성 |
| e110 | 탈출 | `event_captivity_cell_open_door.webp` | 감옥 문 쪽으로 떠나는 인물과 벽에 기대 앉은 수감자 |
| e113 | 합방 | `event_intimacy_red_curtain_bedchamber_kiss.webp` | 붉은 휘장 아래 침상에서 입맞춤하는 두 사람 |
| e114 | 합방_2 | `event_intimacy_cool_moonlight_bedchamber_kiss.webp` | 차가운 달빛 아래 침상에서 입맞춤하는 두 사람 |

유사한 사건은 `duplicate_group`으로 연결하되 서로 다른 장소·시점·구도·행동을 파일명으로 구분했다. 이는 완전 중복 판정이 아니며 개별 에셋은 모두 보존한다. 가족 및 육아 장면과 성인 관계 장면은 분리하고, 강압·결박·친밀한 장면의 경우 실제 등장 인물, 연령, 관계, 동의 및 상황이 확인되기 전에는 자동 노출하지 않는다. 성행위 자체가 확인되지 않는 장면은 입맞춤·포옹·침실 등의 관찰 가능한 상황으로 명명한다.

## 4. Map 검수

14개 모두 게임 환경 배경으로 활용 가능한 구도를 갖고 있다. 객잔 실내/외부, 나루, 시장, 동굴, 죽림, 연무장 등이 명확하게 구분된다. 산수 표현과 낮/밤 조명은 인물 원화보다 상세하지만 환경 에셋의 기능과 양립한다. m005 사천당가, m007 산문, m008 성도, m013 청성산, m014 표국의 고유 장소·세력 연결은 파일명과 시각적 문맥에 근거한 후보이며 실제 ID 확정은 유보한다. W01–W14 문서에 나온 chengdu, qingcheng은 m008/m013의 candidate_location_ids에만 기록했다. 다른 지도에 신규 거점 ID를 생성하지 않는다.

## 5. Portrait 검수

35개 전수 검토. W15 및 WORLD & LORE 양쪽의 동일 이름과 문서용 NPC ID를 확인하고, 원본 명칭과 시각적 복식·직업 특성을 대조했다. 이름이 없는 남성(p007)은 특정 NPC로 연결하지 않았다. 이름이 확인된 34개는 문서 ID 후보를 부여했다. 기존 5명의 runtimeId만 문서 간 일치 여부를 확인해 별도 배열에 기록했다. 시각적 신원 및 대표본 확정은 별도 승인 필요.

| ID | 주요 검수 사항 |
|---|---|
| p001 · 서연_2 | X 원본 경로 보존. 암부와 저채도는 근접하나 손·손에 든 물건 및 좌석 자세 확대 재검토. |
| p002 · 서연_3 | X 원본 경로 보존. 다리와 좌석의 접점이 복잡하고 1번과 유사. |
| p003 · 설한령 | X 원본 경로 보존. 정면 시선 다양성은 좋으나 회청색 의복과 배경 질감이 사실화됨. |
| p004 · 한석 | X 원본 경로 보존. 야외 조명·세부 밀도 차이, 주 버전과 동일 인물 확인 필요. |
| p007 · 남성 | 원화와 유사한 약방·암부·시선·팔 자세. 고유 NPC로 연결할 근거 없음. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |
| p009 · 당소연 | 기준 원화와 동일한 약방·녹색/미색·등불·앉은 구도 계열. 여백 비중이 더 큼; 동일 원본 자체는 아님. |
| p010 · 당소연_2 | 녹색/미색·암부 부합. 기립형 변주이며 얼굴·허리·의복 연결을 identity lock과 대조 필요. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |
| p011 · 당소연_3 | 등불·암부·꽃·녹색/미색 부합. 얼굴 각도 및 다리 비율을 기준 원화와 대조 필요. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |
| p012 · 당유리 | 기관술 작업 복식과 장면 부합. 17세 설정: 비성인 전용의 성장/직업 맥락만 허용. |
| p017 · 서연 | 낮 수레·표사 역할과 부합. 기존 성별 미정 유지; X 변형과 구분. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |
| p018 · 석무강 | 광산·팔짱·건장한 체격 부합. 전완과 어깨가 크게 표현되어 비례 재검토 권장. |
| p019 · 설아 | 기관술 작업 장면 부합. 14세 설정: 비성인 전용의 성장/직업 맥락만 허용. |
| p020 · 설한령 | 설경·모피 깃과 청회 계열 부합. 얼굴 및 배경 묘사 밀도가 높음. |
| p022 · 양희 | 목재 작업 도구와 실용 복식은 부합. W15 여성 설정과 시각적 인상(중성적 외형)이 다소 모호하여 의도 확인 필요; 성별 추정 변경 금지. |
| p023 · 옥대희 | 약재와 녹색 의복은 부합. W15의 실용적인 소매·연구 자세 대신 원화형 좌정·장식 복식 사용; 직업별 차별성 확인. |
| p028 · 진무결 | 암부·붉은 달·앉은 무인 구도는 근접. 기존 성별 미정 유지; 화산파 표식은 확정하지 않음. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |
| p030 · 청무 | 암부·두루마리·청회/백색 복식 방향 근접. 기존 성별 미정 유지; 확정 얼굴 기준 별도 대조 필요. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |
| p031 · 한석 | 약방·저울·백발 노인 방향 부합. X 변형과 구별; 기존 성별 미정 유지. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |

X 폴더의 4개 이미지는 원래 경로와 검수 이력을 보존하고 해당 인물의 일반 변형 후보 폴더에 편입했다. 이를 삭제하거나 DEPRECATED로 확정하지 않는다. 당소연 최초 원화와 p009는 매우 유사한 구도 계열이지만 별도 파일이며 p009를 최초 원화 그 자체로 취급하지 않는다. p010/p011도 identity lock 확정본이 아니다. 기존 성별 미정 4인의 설정을 이미지 인상만으로 갱신하지 않는다.

## 6. 게임 적용 규칙 (Codex)

- JSON의 `assets` 배열을 검수용 원장으로 사용한다. 이 파일은 저작용이며 런타임 assets.json을 대체하지 않는다. `auto_apply=false`를 유지한다.
- `APPROVED`, `CONDITIONAL`, `NEEDS_REVIEW`는 검수 상태이며 모두 활용 후보이다. 기존 HOLD만을 이유로 등록 후보에서 제외하지 않는다. 실제 장면 조건과 매핑 근거는 개별 검토한다.
- 개별 ZIP의 `archive_path` 또는 통합 ZIP 및 압축 해제 폴더의 `inbox_relative_path`를 기준으로 파일을 찾고 `output_sha256`를 확인한다. 이전 경로는 `previous_archive_path`에 보존한다. 신규 이미지는 해당 유형·인물 폴더에 추가하고 Registry를 증분 갱신한다.
- 기존 게임 데이터의 event ID, location ID, character runtime ID, 에셋 등록 구조를 먼저 대조한다. 사건 이미지는 범용 장면 후보이며 event_ids는 빈 배열이다. 실제 사건의 참여자, 결과, 위치, 생존 및 연령·동의 조건을 평가한 후에만 연결한다.
- 동일 NPC의 초상 변형을 임의로 하나로 병합하거나 기본 대표 이미지로 교체하지 않는다. 4:5 계열 초상 원본은 보존하고 W15에서 제안한 1:1 초상은 별도의 승인된 파생물로 제작한다.
- Event/Map에는 16:9 근사와 2:1 이미지가 혼재한다. 원본 비율 유지; UI에서 임의 stretch/crop하지 말고 실제 레이아웃에서 확인한다.
- 게임 파일 수정 및 저장소 push를 수행하지 않았다. 현재 프로젝트의 CANON 설정을 변경하지 않았다.

## 7. 전체 개별 검수 원장

모든 이미지별 세부 검수는 아래와 Asset_Registry.csv/json에 기록한다.

| ID | 원본 | 신규 파일명 | 판정 | 검수 의견 |
|---|---|---|---|---|
| e001 | Event/가족.png | `event_family_courtyard_shared_meal.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e002 | Event/감금.png | `event_captivity_cell_chained_man.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e003 | Event/감금_2.png | `event_captivity_cell_chained_woman.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e004 | Event/강압.png | `event_coercion_hall_document_demand.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 강압 여부 및 문서 내용 확인 필요. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e005 | Event/강압_2.png | `event_coercion_hall_chin_grip_man.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e006 | Event/강압_3.png | `event_coercion_hall_chin_grip_woman.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e007 | Event/강압_4.png | `event_coercion_chamber_bound_woman.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e008 | Event/강탈.png | `event_robbery_caravan_chest_seizure.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 강탈 성립·소유권은 이미지로 확정 불가. |
| e009 | Event/경지돌파.png | `event_cultivation_cliff_golden_breakthrough.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 경지 상승의 실제 발생 확인 필요. |
| e010 | Event/경지돌파_악인.png | `event_cultivation_cliff_crimson_breakthrough.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 붉은 기운만으로 악인 성향을 확정할 수 없음. |
| e011 | Event/계승.png | `event_succession_hall_sword_handover.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 계승 완료 여부 및 전달 물건 확인 필요. |
| e012 | Event/고문.png | `event_interrogation_dungeon_bound_man.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e013 | Event/고문_2.png | `event_interrogation_dungeon_bound_woman_female_guard.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e014 | Event/고문_3.png | `event_interrogation_dungeon_bound_woman_male_guard.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e015 | Event/구속.png | `event_captivity_dungeon_chain_guard.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e016 | Event/구속_2.png | `event_captivity_courtyard_rope_restraint.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e017 | Event/굴복.png | `event_submission_courtyard_bowed_man.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e018 | Event/굴복_2.png | `event_submission_hall_kneeling_woman.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e019 | Event/굴복_3.png | `event_submission_hall_prostrate_man.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e020 | Event/권력찬탈.png | `event_power_hall_coup_aftermath.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 권력찬탈 성공 여부는 장면만으로 확정 불가. |
| e021 | Event/권력찬탈_2.png | `event_power_throne_night_allegiance.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 권력찬탈보다 권좌 앞 복종 장면이 명확. |
| e022 | Event/기루 방문.png | `event_courtesan_house_lounge_conversation_wide.webp` | APPROVED | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. |
| e023 | Event/기루방문.png | `event_courtesan_house_lantern_lounge_conversation.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e024 | Event/납치.png | `event_captivity_courtyard_escorted_prisoner.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 납치인지 체포인지 불명. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e025 | Event/노천온천.png | `event_bath_outdoor_spring_pair.webp` | NEEDS_REVIEW | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e026 | Event/도박.png | `event_gambling_table_dice_group.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e027 | Event/도박_2.png | `event_gambling_table_dice_close.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e028 | Event/독살.png | `event_poisoning_banquet_collapse.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 독살 사망이나 독의 존재는 이미지로 확정 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e029 | Event/독살_2.png | `event_poisoning_cup_and_reclining_man.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 독살인지 단순 실신인지 불명. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e030 | Event/동침.png | `event_intimacy_bedchamber_seated_pair.webp` | NEEDS_REVIEW | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e031 | Event/동침_2.png | `event_intimacy_bedchamber_resting_pair.webp` | NEEDS_REVIEW | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e032 | Event/동침_3.png | `event_intimacy_bedchamber_face_to_face.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e033 | Event/마공습득.png | `event_cultivation_cave_crimson_manual_study.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 마공 습득 여부 불명. |
| e034 | Event/마공전수.png | `event_cultivation_cave_crimson_energy_transfer.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 전수 결과·계열 불명. |
| e035 | Event/마교입문.png | `event_faction_cavern_kneeling_audience.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 입문 완료 여부 불명. |
| e036 | Event/멸문.png | `event_destruction_burning_sect_night.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 멸문 완료 여부 불명. |
| e037 | Event/목욕.png | `event_bath_indoor_hair_washing.webp` | NEEDS_REVIEW | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e038 | Event/무공전수.png | `event_cultivation_pavilion_golden_energy_transfer.webp` | APPROVED | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. |
| e039 | Event/무림대회.png | `event_combat_arena_tournament.webp` | APPROVED | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. |
| e040 | Event/밀회.png | `event_meeting_rainy_veranda_encounter.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 밀회 여부는 사건 문맥 필요. |
| e041 | Event/배신.png | `event_captivity_night_prisoner_escort.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 배신보다 결박된 인물의 호송이 명확. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e042 | Event/배신_2.png | `event_betrayal_chamber_hidden_blade.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 배신 여부 및 칼의 사용 결과 불명. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e043 | Event/범죄자.png | `event_crime_hall_evidence_hearing.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 범죄 성립·유죄 확정 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e044 | Event/복수-후속.png | `event_revenge_rainy_dock_aftermath.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 복수 결과인지 다른 폭력 사건인지 불명. |
| e045 | Event/복수.png | `event_revenge_courtyard_execution_threat.webp` | NEEDS_REVIEW | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 복수 동기 불명. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e046 | Event/복수_2.png | `event_revenge_burning_hall_aftermath.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 복수 동기 불명. |
| e047 | Event/불륜.png | `event_relationship_pondside_secret_witness.webp` | NEEDS_REVIEW | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. 기혼 여부·불륜 여부 불명. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e048 | Event/비급.png | `event_discovery_cave_manual_altar.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 비급의 내용 불명. |
| e049 | Event/비무.png | `event_combat_sunset_pavilion_duel.webp` | APPROVED | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. |
| e050 | Event/사별.png | `event_mourning_bedside_grief.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 사별 관계 불명. |
| e051 | Event/사제.png | `event_mentorship_pavilion_master_blessing.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e052 | Event/사치.png | `event_luxury_banquet_gold_and_wine.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e053 | Event/살인-객잔.png | `event_violence_inn_street_aftermath.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 사망·살인 성립 불명. |
| e054 | Event/살인-성도.png | `event_violence_city_street_aftermath.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 성도인지 확인 필요; 사망·살인 성립 불명. |
| e055 | Event/색공.png | `event_cultivation_chamber_golden_aura_pair.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 색공의 기술·발동 조건은 이미지로 확정 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e056 | Event/생사결.png | `event_combat_night_bridge_standoff.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 생사결 계약·결과 불명. |
| e057 | Event/생존.png | `event_survival_burning_sect_survivor.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 생존 여부 및 사건 결과 확인 필요. |
| e058 | Event/암거래.png | `event_trade_night_dock_document_deal.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 불법 거래 여부는 문맥 필요. |
| e059 | Event/암살.png | `event_stealth_rooftop_surveillance.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 암살 실행보다 지붕 위 감시가 명확. |
| e060 | Event/애증.png | `event_relationship_rainy_close_confrontation.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 애증이라는 내면 상태는 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e061 | Event/애증_2.png | `event_relationship_chamber_chin_grip_close.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 애증이라는 내면 상태는 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e062 | Event/야영.png | `event_travel_campfire_map_reading.webp` | APPROVED | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. |
| e063 | Event/약탈.png | `event_raid_rainy_caravan_attack.webp` | APPROVED | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. |
| e064 | Event/연적.png | `event_relationship_rival_seated_witness.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 연적 관계 여부 확인 필요. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e065 | Event/연적_2.png | `event_relationship_rival_shoulder_intervention.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 연적 관계 여부 확인 필요. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e066 | Event/연정.png | `event_relationship_moonlit_reclining_affection.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 연정 여부 확인 필요. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e067 | Event/연정_2.png | `event_relationship_rainy_face_to_face.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 연정 여부 확인 필요. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e068 | Event/온천.png | `event_bath_indoor_spring_pair.webp` | NEEDS_REVIEW | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e069 | Event/욕정.png | `event_intimacy_moonlit_reclining_pair.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 욕정이라는 내면 상태는 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e070 | Event/욕정_2.png | `event_intimacy_lantern_reclining_pair.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 욕정이라는 내면 상태는 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e071 | Event/우정.png | `event_friendship_riverside_shared_drink.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e072 | Event/운기.png | `event_cultivation_chamber_palm_energy_exchange.webp` | APPROVED | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. |
| e073 | Event/위협.png | `event_threat_night_dock_kneeling_captive.webp` | NEEDS_REVIEW | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 위협의 구체 내용 확인 필요. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e074 | Event/유언.png | `event_farewell_bedside_elder_instruction.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e075 | Event/유언_2.png | `event_farewell_bedside_hand_clasp.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e076 | Event/유혹.png | `event_intimacy_moonlit_veranda_approach.webp` | NEEDS_REVIEW | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. 유혹 의도 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e077 | Event/유혹_1.png | `event_intimacy_red_curtain_male_approach.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 유혹 의도 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e078 | Event/유혹_2.png | `event_intimacy_red_curtain_female_approach.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 유혹 의도 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e079 | Event/육아.png | `event_family_courtyard_pinwheel_play.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e080 | Event/육아_2.png | `event_family_courtyard_first_steps.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e081 | Event/은.png | `event_relationship_blossom_face_to_face.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 원본 은(恩) 의미 불명; 은혜를 주고받는 행동은 보이지 않음. |
| e082 | Event/은퇴.png | `event_retirement_sunset_veranda_solitude.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 은퇴 사실 확인 불가; 휴식으로도 사용 가능. |
| e083 | Event/은혜.png | `event_care_courtyard_wound_dressing.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 은혜 성립보다 상처 돌봄이 명확. |
| e084 | Event/음주.png | `event_drinking_moonlit_solo_cup.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e085 | Event/의형제.png | `event_brotherhood_pavilion_handclasp.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e086 | Event/인질.png | `event_hostage_hall_standoff_bound_woman.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 인질 협상 여부 확인 필요. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e087 | Event/인질_2.png | `event_hostage_hall_seated_guard.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 인질인지 수감자인지 확인 필요. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e088 | Event/입맞춤.png | `event_kiss_red_curtain_reclining.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e089 | Event/입맞춤_2.png | `event_kiss_moonlit_reclining.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e090 | Event/입맞춤_3.png | `event_kiss_sunset_blossom_pavilion.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e091 | Event/장례.png | `event_mourning_snowy_funeral_bier.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 장례 관계 확인 필요. |
| e092 | Event/재회.png | `event_reunion_snowy_courtyard_embrace.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 재회 여부는 실제 사건 이력 필요. |
| e093 | Event/정략혼.png | `event_marriage_hall_contract_negotiation.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 정략 여부는 계약 및 당사자 의사 확인 필요. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e094 | Event/정략혼_2.png | `event_marriage_formal_ceremony_witnesses.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 혼례 복식은 확인되나 정략혼 여부는 불명. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e095 | Event/정사.png | `event_intimacy_bedchamber_moonlit_kiss.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 성행위 자체를 확인할 수 없으므로 입맞춤 장면으로 분류. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e096 | Event/정사_2.png | `event_intimacy_bedchamber_close_embrace.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 성행위 자체를 확인할 수 없으므로 포옹 장면으로 분류. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e097 | Event/주연.png | `event_banquet_crowded_hall_toast.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e098 | Event/주연_2.png | `event_banquet_table_group_toast.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e099 | Event/주화입마.png | `event_cultivation_cliff_crimson_deviation.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 주화입마 확정은 엔진 상태 필요. |
| e100 | Event/질투.png | `event_relationship_veranda_hidden_observer.webp` | NEEDS_REVIEW | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. 질투 감정은 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e101 | Event/질투_2.png | `event_relationship_doorway_witness.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 질투 감정은 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e102 | Event/집착.png | `event_obsession_desk_portrait_letters.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 집착 여부는 내면·과거 이력 필요. |
| e103 | Event/천하제패.png | `event_power_cliff_city_overlook.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 천하제패 결과는 장면만으로 확정 불가. |
| e104 | Event/천하제패_2.png | `event_power_golden_throne_audience.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 천하제패 결과는 장면만으로 확정 불가. |
| e105 | Event/첩실.png | `event_relationship_private_hall_kneeling_audience.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 첩실 신분은 이미지로 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e106 | Event/첫 만남.png | `event_meeting_riverside_daytime_conversation.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 첫 만남 여부는 이력 필요. |
| e107 | Event/총애.png | `event_relationship_lounge_head_touch.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 총애 관계는 실제 상태 확인 필요. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e108 | Event/추모.png | `event_mourning_sunset_graveside.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e109 | Event/출생.png | `event_birth_bedside_newborn_family.webp` | APPROVED | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. |
| e110 | Event/탈출.png | `event_captivity_cell_open_door.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 탈출 완료보다 감옥 문과 수감자 장면이 명확. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e111 | Event/폐관수련.png | `event_cultivation_cave_secluded_meditation.webp` | APPROVED | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. |
| e112 | Event/포로.png | `event_captivity_courtyard_bowed_prisoner.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 포로 신분은 실제 상태 확인 필요. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e113 | Event/합방.png | `event_intimacy_red_curtain_bedchamber_kiss.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 합방 성립 여부는 이미지로 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e114 | Event/합방_2.png | `event_intimacy_cool_moonlight_bedchamber_kiss.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 합방 성립 여부는 이미지로 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e115 | Event/합방_3.png | `event_intimacy_moonlit_bedchamber_approach.webp` | NEEDS_REVIEW | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. 합방 성립 여부는 이미지로 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e116 | Event/합방_4.png | `event_intimacy_moonlit_bedchamber_embrace.webp` | NEEDS_REVIEW | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. 합방 성립 여부는 이미지로 확인 불가. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e117 | Event/향락.png | `event_courtesan_house_banquet_reclining_pair.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e118 | Event/향락_2.png | `event_luxury_banquet_multiple_attendants.webp` | NEEDS_REVIEW | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. 실제 인물·연령·관계·사건 조건 및 필요한 경우 동의 확인 전 자동 노출 금지. |
| e119 | Event/혼인.png | `event_marriage_outdoor_wedding_handclasp.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e120 | Event/혼인_2.png | `event_marriage_indoor_wedding_handclasp.webp` | CONDITIONAL | 인물·배경의 사실적 세부와 중간톤이 원화보다 많음; 동일 톤 보정 검토. |
| e121 | Event/화해.png | `event_reconciliation_dark_apothecary_conversation.webp` | CONDITIONAL | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. 화해 성립은 대화 이력 필요. |
| e122 | Event/화해_2.png | `event_reconciliation_dark_apothecary_embrace.webp` | CONDITIONAL | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. 화해 성립은 대화 이력 필요. |
| e123 | Event/휴식.png | `event_rest_moonlit_riverside_veranda.webp` | APPROVED | 원화의 암부·제한 팔레트·큰 색면이 비교적 유지됨. |
| e124 | Event/흑도거래.png | `event_trade_night_dock_box_deal.webp` | CONDITIONAL | 원경 중심으로 인체 세부 판정 제한; 풍경용 묘사 밀도 높음. 흑도 소속·불법 거래 여부 확인 필요. |
| m001 | Map/강변.png | `map_riverside_ferry_dock.webp` | APPROVED | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. |
| m002 | Map/객잔_내부.png | `map_inn_interior_main_hall.webp` | APPROVED | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. |
| m003 | Map/객잔_외부.png | `map_inn_exterior_storefront.webp` | APPROVED | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. |
| m004 | Map/동굴.png | `map_cave_sunlit_pool.webp` | APPROVED | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. |
| m005 | Map/사천당가.png | `map_compound_garden_bridge.webp` | CONDITIONAL | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. 원본 사천당가 명칭과 정원형 세가 건물은 양립하나 장소 고유 식별 증거 부족. 당가 후보만 유지. |
| m006 | Map/산길.png | `map_mountain_cliffside_path.webp` | APPROVED | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. |
| m007 | Map/산문.png | `map_sect_mountain_gate.webp` | CONDITIONAL | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. 산문 간판 및 문파 구조. 청성산문으로 보이는 간판은 확대 확인 후만 고유 ID 연결. |
| m008 | Map/성도.png | `map_city_canal_city_gate.webp` | CONDITIONAL | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. 원본 성도와 수로 도시의 표현은 양립하나 지명 자체는 불명; chengdu 후보. |
| m009 | Map/시장.png | `map_market_daytime_street.webp` | APPROVED | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. |
| m010 | Map/약방.png | `map_apothecary_interior_cabinets.webp` | APPROVED | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. |
| m011 | Map/연무장.png | `map_training_courtyard.webp` | APPROVED | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. |
| m012 | Map/죽림.png | `map_bamboo_forest_pavilion.webp` | APPROVED | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. |
| m013 | Map/청성산.png | `map_mountain_temple_waterfalls.webp` | CONDITIONAL | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. 원본 청성산과 산악 도관형 구조는 양립하나 지명 자체는 불명; qingcheng 후보. |
| m014 | Map/표국.png | `map_escort_compound_courtyard.webp` | CONDITIONAL | 배경 에셋으로서 색채·산수·목조건축 일관성 양호. 세부 밀도는 기준 인물 원화보다 높음; 인체 판정 해당 없음. 표국형 간판 및 화물. 성도 표국 후보로는 가능하지만 특정 조직 ID 미확정. |
| p001 | Portrait/X/서연_2.png | `portrait_seo_yeon_dark_wagon_seated_a.webp` | NEEDS_REVIEW | X 원본 경로 보존. 암부와 저채도는 근접하나 손·손에 든 물건 및 좌석 자세 확대 재검토. |
| p002 | Portrait/X/서연_3.png | `portrait_seo_yeon_dark_wagon_seated_b.webp` | NEEDS_REVIEW | X 원본 경로 보존. 다리와 좌석의 접점이 복잡하고 1번과 유사. |
| p003 | Portrait/X/설한령.png | `portrait_seol_hanryeong_snowy_front_standing.webp` | NEEDS_REVIEW | X 원본 경로 보존. 정면 시선 다양성은 좋으나 회청색 의복과 배경 질감이 사실화됨. |
| p004 | Portrait/X/한석.png | `portrait_han_seok_daylight_herb_study.webp` | NEEDS_REVIEW | X 원본 경로 보존. 야외 조명·세부 밀도 차이, 주 버전과 동일 인물 확인 필요. |
| p005 | Portrait/나흑목.png | `portrait_na_heukmok_forest_standing.webp` | CONDITIONAL | 녹색 의복·수장형 실루엣과 W15 방향 부합. 숲 배경의 세부 밀도가 높음. |
| p006 | Portrait/남궁정.png | `portrait_namgung_jeong_hall_seated.webp` | CONDITIONAL | 남색 장포와 앉은 자세는 W15 방향과 부합. 얼굴 및 배경 명암이 사실적. |
| p007 | Portrait/남성.png | `portrait_unassigned_male_dark_apothecary_seated.webp` | NEEDS_REVIEW | 원화와 유사한 약방·암부·시선·팔 자세. 고유 NPC로 연결할 근거 없음. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |
| p008 | Portrait/당문혁.png | `portrait_tang_munhyeok_apothecary_standing.webp` | CONDITIONAL | 약장·정갈한 장포·연령 인상 부합. 배경이 다소 복잡함. |
| p009 | Portrait/당소연.png | `portrait_tang_soyeon_dark_apothecary_wide_seated.webp` | APPROVED | 기준 원화와 동일한 약방·녹색/미색·등불·앉은 구도 계열. 여백 비중이 더 큼; 동일 원본 자체는 아님. |
| p010 | Portrait/당소연_2.png | `portrait_tang_soyeon_dark_apothecary_standing.webp` | CONDITIONAL | 녹색/미색·암부 부합. 기립형 변주이며 얼굴·허리·의복 연결을 identity lock과 대조 필요. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |
| p011 | Portrait/당소연_3.png | `portrait_tang_soyeon_dark_apothecary_close_seated.webp` | CONDITIONAL | 등불·암부·꽃·녹색/미색 부합. 얼굴 각도 및 다리 비율을 기준 원화와 대조 필요. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |
| p012 | Portrait/당유리.png | `portrait_tang_yuri_workshop_mechanism.webp` | CONDITIONAL | 기관술 작업 복식과 장면 부합. 17세 설정: 비성인 전용의 성장/직업 맥락만 허용. |
| p013 | Portrait/도연비.png | `portrait_do_yeonbi_western_mountain_shawl.webp` | CONDITIONAL | 두건과 겹옷·산악 배경은 W15 후보와 부합. 풍경 디테일이 강함. |
| p014 | Portrait/묵르칸.png | `portrait_muk_reukan_steppe_standing.webp` | CONDITIONAL | 초원·모피 깃·기마 집단 지도자 후보 표현 부합. 얼굴 세부와 풍경은 사실적. |
| p015 | Portrait/미련.png | `portrait_mi_ryeon_night_lounge_seated.webp` | CONDITIONAL | 야간 실내·자주색 계열·앉은 자세 부합. 기준 원화에 가까운 조명. |
| p016 | Portrait/백설.png | `portrait_baek_seol_workshop_weapon_repair.webp` | CONDITIONAL | 실용 복식·병기 손질 장면 부합. 손과 칼자루 접점 확대 검토 권장. |
| p017 | Portrait/서연.png | `portrait_seo_yeon_daylight_wagon_seated.webp` | CONDITIONAL | 낮 수레·표사 역할과 부합. 기존 성별 미정 유지; X 변형과 구분. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |
| p018 | Portrait/석무강.png | `portrait_seok_mugang_mine_guard_folded_arms.webp` | CONDITIONAL | 광산·팔짱·건장한 체격 부합. 전완과 어깨가 크게 표현되어 비례 재검토 권장. |
| p019 | Portrait/설아.png | `portrait_seol_a_riverside_mechanism.webp` | CONDITIONAL | 기관술 작업 장면 부합. 14세 설정: 비성인 전용의 성장/직업 맥락만 허용. |
| p020 | Portrait/설한령.png | `portrait_seol_hanryeong_snowy_pavilion_side.webp` | CONDITIONAL | 설경·모피 깃과 청회 계열 부합. 얼굴 및 배경 묘사 밀도가 높음. |
| p021 | Portrait/악정언.png | `portrait_ak_jeongeon_mountain_crimson_standing.webp` | CONDITIONAL | 적색 장포와 원로형 자세 부합. 산악 배경의 세밀화. |
| p022 | Portrait/양희.png | `portrait_yang_hui_construction_beam.webp` | NEEDS_REVIEW | 목재 작업 도구와 실용 복식은 부합. W15 여성 설정과 시각적 인상(중성적 외형)이 다소 모호하여 의도 확인 필요; 성별 추정 변경 금지. |
| p023 | Portrait/옥대희.png | `portrait_ok_daehee_daylight_clinic_seated.webp` | NEEDS_REVIEW | 약재와 녹색 의복은 부합. W15의 실용적인 소매·연구 자세 대신 원화형 좌정·장식 복식 사용; 직업별 차별성 확인. |
| p024 | Portrait/위천명.png | `portrait_wi_cheonmyeong_moonlit_black_robe.webp` | CONDITIONAL | 검붉은 복식과 절제된 자세 부합. 교주 여부 등 지위 확정 금지. |
| p025 | Portrait/유진.png | `portrait_yu_jin_bamboo_traveler.webp` | CONDITIONAL | 유랑·검객형 복식과 죽림 부합. 배경 밀도가 높음. |
| p026 | Portrait/은리.png | `portrait_eun_ri_western_scout_seated.webp` | CONDITIONAL | 두건·활·협곡 부합. 손 및 활 연결 세부는 확대 확인 권장. |
| p027 | Portrait/적연화.png | `portrait_jeok_yeonhwa_river_dock_standing.webp` | CONDITIONAL | 나루·붉은 짧은 상의·바지 부합. 직업별 실루엣 구분이 양호. |
| p028 | Portrait/진무결.png | `portrait_jin_mugyeol_crimson_moon_seated.webp` | CONDITIONAL | 암부·붉은 달·앉은 무인 구도는 근접. 기존 성별 미정 유지; 화산파 표식은 확정하지 않음. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |
| p029 | Portrait/진범철.png | `portrait_jin_beomcheol_study_scroll.webp` | CONDITIONAL | 문서와 두루마리·연구자 자세 부합. 전경 손과 문서 접촉 확대 확인 권장. |
| p030 | Portrait/청무.png | `portrait_qing_mu_dark_scroll_reading.webp` | CONDITIONAL | 암부·두루마리·청회/백색 복식 방향 근접. 기존 성별 미정 유지; 확정 얼굴 기준 별도 대조 필요. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |
| p031 | Portrait/한석.png | `portrait_han_seok_dark_apothecary_scale.webp` | CONDITIONAL | 약방·저울·백발 노인 방향 부합. X 변형과 구별; 기존 성별 미정 유지. 정식 identity lock 및 대표본 선택은 사용자/ART DIRECTION 승인 필요. |
| p032 | Portrait/허상균.png | `portrait_heo_sanggyun_merchant_hall_seated.webp` | CONDITIONAL | 상단주형 장포·실내·앉은 자세 부합. 사실적인 수염과 얼굴 대비. |
| p033 | Portrait/현진.png | `portrait_hyeon_jin_misty_temple_standing.webp` | CONDITIONAL | 청회색 도포·백발·문파 뜰 부합. 산수화 밀도가 높아 원화 대비 스타일 차이. |
| p034 | Portrait/혜원.png | `portrait_hye_won_temple_steps_seated.webp` | CONDITIONAL | 삭발·승복·사찰 계단으로 역할 구분 양호. 야외 배경 밀도가 높음. |
| p035 | Portrait/황보천화.png | `portrait_hwangbo_cheonhwa_temple_courtyard_standing.webp` | CONDITIONAL | 중립색 무복·검객형 자세 부합. 산문 복식과 소속 표식은 확정하지 않음. |

## 8. 유형별 분류 목록

### EVENT (124개 / 48개 폴더)

| 분류 | 이미지 수 |
|---|---:|
| `banquet` | 2 |
| `bath` | 3 |
| `betrayal` | 1 |
| `birth` | 1 |
| `brotherhood` | 1 |
| `captivity` | 8 |
| `care` | 1 |
| `coercion` | 4 |
| `combat` | 3 |
| `courtesan_house` | 3 |
| `crime` | 1 |
| `cultivation` | 9 |
| `destruction` | 1 |
| `discovery` | 1 |
| `drinking` | 1 |
| `faction` | 1 |
| `family` | 3 |
| `farewell` | 2 |
| `friendship` | 1 |
| `gambling` | 2 |
| `hostage` | 2 |
| `interrogation` | 3 |
| `intimacy` | 14 |
| `kiss` | 3 |
| `luxury` | 2 |
| `marriage` | 4 |
| `meeting` | 2 |
| `mentorship` | 1 |
| `mourning` | 3 |
| `obsession` | 1 |
| `poisoning` | 2 |
| `power` | 4 |
| `raid` | 1 |
| `reconciliation` | 2 |
| `relationship` | 12 |
| `rest` | 1 |
| `retirement` | 1 |
| `reunion` | 1 |
| `revenge` | 3 |
| `robbery` | 1 |
| `stealth` | 1 |
| `submission` | 3 |
| `succession` | 1 |
| `survival` | 1 |
| `threat` | 1 |
| `trade` | 2 |
| `travel` | 1 |
| `violence` | 2 |

### MAP (14개 / 12개 폴더)

| 분류 | 이미지 수 |
|---|---:|
| `apothecary` | 1 |
| `bamboo` | 1 |
| `cave` | 1 |
| `city` | 1 |
| `compound` | 1 |
| `escort` | 1 |
| `inn` | 2 |
| `market` | 1 |
| `mountain` | 2 |
| `riverside` | 1 |
| `sect` | 1 |
| `training` | 1 |

### PORTRAIT (35개 / 29개 폴더)

| 분류 | 이미지 수 |
|---|---:|
| `ak_jeongeon` | 1 |
| `baek_seol` | 1 |
| `do_yeonbi` | 1 |
| `eun_ri` | 1 |
| `han_seok` | 2 |
| `heo_sanggyun` | 1 |
| `hwangbo_cheonhwa` | 1 |
| `hye_won` | 1 |
| `hyeon_jin` | 1 |
| `jeok_yeonhwa` | 1 |
| `jin_beomcheol` | 1 |
| `jin_mugyeol` | 1 |
| `mi_ryeon` | 1 |
| `muk_reukan` | 1 |
| `na_heukmok` | 1 |
| `namgung_jeong` | 1 |
| `ok_daehee` | 1 |
| `qing_mu` | 1 |
| `seo_yeon` | 3 |
| `seok_mugang` | 1 |
| `seol_a` | 1 |
| `seol_hanryeong` | 2 |
| `tang_munhyeok` | 1 |
| `tang_soyeon` | 3 |
| `tang_yuri` | 1 |
| `unassigned_male` | 1 |
| `wi_cheonmyeong` | 1 |
| `yang_hui` | 1 |
| `yu_jin` | 1 |

