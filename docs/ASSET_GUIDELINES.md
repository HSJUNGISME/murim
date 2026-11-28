# ASSET GUIDELINES — 표현과 연결

선정·권리·고지·추가 검토의 정본은 기존 루트 [ASSET_REGISTRY](../ASSET_REGISTRY.md)다. 여기서는 표현 규격과 연결 계약만 관리하며 별도의 승인 절차를 만들지 않는다. 방향은 [ART_DIRECTION](ART_DIRECTION.md), 개별 외형은 [CHARACTER_DESIGN_BIBLE](CHARACTER_DESIGN_BIBLE.md)를 따른다.

| 유형 | 권장 비율 | 용도 |
|---|---|---|
| portrait | 원본 비율(현재1122:1402)·contain | 대화/인물 정보 |
| character | 4:5 | 첫 등장/인물 소개 |
| scene | 16:9 | 현재 사건 |
| key_visual | 4:5 또는16:9 | 캠페인 |
| martial_card | 2:3 | P2.2 무학공방 카드 |
| location | 16:9 | 장소 |

현재 실제 파일/권리/수량·증분 등록 운영은 루트 ASSET_REGISTRY의 Artwork v1.1을 따른다. 입력 원본 메타데이터(artwork/Asset_Registry.json)와 사용 조건(artwork/mappings.json)을 조합하여 src/data/assets.json을 생성하며 이 파일을 직접 이중 관리하지 않는다.

assets.ts의 Zod는 ID·인물/장소/사건/캠페인 노드/무공·초식 참조, 유형, 안전한 /art/ 경로, 출처·권리 기록, 생존/현장·소속/직업·시간대 조건을 검사한다. 검수 상태 DRAFT/REVIEW/CANON/DEPRECATED와 표시 허용 usage:enabled/candidate를 구분한다. 기존 CANON manifest는 호환되며 명시적인 candidate는 표시하지 않는다. 이번 REVIEW 그림은 명시적 매핑과 권리 근거로만 활성화하며 CANON으로 승격하지 않는다. 메타데이터 검수 등급만으로 활용 후보를 제외하지 않는다.

초상/대표 그림은 실제 인지·생존·위치·이동/직업과 낮·밤 조건을 따르고, 장소 그림은 현재 실제 거점, 배경 그림은 인지한 사건/캠페인의 실제 노드·단계에만 표시한다. 비공개 결말이나 미활성 NPC·미구현 장소를 이미지로 만들지 않는다. EVENT에 인물이 그려져 있다는 이유로 임의의 플레이어/배역을 대입하지 않는다. source의 event_scene_key는 분류 키이며 실제 엔진 eventId가 아니다. 후속 실제 장면과 얼굴/복식/행위/장소가 맞을 때 매핑한다.

public/art/characters, locations, scenes, martial-arts, key-visuals 구조는 유지한다. 등록은 원본 WebP 바이트 복사이며 재압축/리사이즈/크롭/색보정0이다. 현재5표시 슬롯과 P2.2 martial_card 슬롯은 실행 가능하지만 실제 Key Visual·무공 카드 그림은 아직 등록0이다. artwork의 유형과 runtime의 표시 슬롯은 구분한다. 예를 들어 MAP 약방 그림은 인지한 약방 대화의 scene 배경으로 사용할 수 있지만 인물 초상으로 사용하지 않는다.

UI Artwork는 projection만 받고 lazy/async 로드한다. 조회는 시간/RNG/세계 상태를 바꾸지 않는다. 미등록이면 이미지 영역을 만들지 않고 실패 시 원래 서술·선택을 보존한다. 원본 종횡비·전 영역을 contain/height:auto로 유지한다. 큰 화면은 최대420px, 모바일은260px로 공간을 제한한다. 초상도 사각형 cover 크롭을 사용하지 않는다. 모든 그림 일괄 preload나 갤러리로 비공개 세계 정보를 노출하지 않는다. 실기기/저속망·세부 화질/성능 검수는 실제 실행 여부를 별도 기록한다.
