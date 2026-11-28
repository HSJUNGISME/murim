# ASSET GUIDELINES — 표현과 연결

선정·권리·고지·추가 검토의 정본은 기존 루트 [ASSET_REGISTRY](../ASSET_REGISTRY.md)다. 여기서는 표현 규격과 연결 계약만 관리하며 별도의 승인 절차를 만들지 않는다. 방향은 [ART_DIRECTION](ART_DIRECTION.md), 개별 외형은 [CHARACTER_DESIGN_BIBLE](CHARACTER_DESIGN_BIBLE.md)를 따른다.

| 유형 | 권장 비율 | 용도 |
|---|---|---|
| portrait | 1:1 | 대화/인물 정보 |
| character | 4:5 | 첫 등장/인물 소개 |
| scene | 16:9 | 현재 사건 |
| key_visual | 4:5 또는16:9 | 캠페인 |
| martial_card | 2:3 | P2.2 무학공방 카드 |
| location | 16:9 | 장소 |

현재 `src/data/assets.json`은 빈 목록이다. `assets.ts` Zod가 ID, 인물/장소/사건/장면 단계/무공/초식 참조, 유형, `/art/` 안의 로컬 이미지 경로(webp/avif/png/jpg), 버전, DRAFT/REVIEW/CANON/DEPRECATED, 출처·제작자·라이선스·권리 기록, 생존/현장 조건을 검사한다. 필수 고지가 없거나 알려지지 않은 연결 ID·외부 URL·상위 경로는 거부한다.

현재 실행 연결은 **초상화(주변 인물/대화/인연), 대표 이미지(인물 시트/인연 상세), 장소(현재 장면/지도), 서사 장면(인지한 사건/캠페인 장면), 캠페인 Key Visual**이다. 유형별 타깃을 분리하며 `campaignId`, `campaignNode`, 소속/직업 조건을 검증한다. 같은 이미지를 잘못된 유형의 화면에서 재사용하지 않는다. 실제 인지·장소·생존/이동·사건 단계가 맞는 CANON 등록만 선택한다. 무공/카드 참조는 메타데이터만 검증하며 카드 UI는 PLANNED다. JSON의 CANON 표기는 실제 디자인 확인·권리 기록과 함께 유지해야 하며 코드가 권리 검토를 대신하지 않는다.

원본 등록용 `asset-inbox/`는 Git에서 제외한다. 최적화·권리 확인한 파생 파일은 `public/art/characters/`, `locations/`, `scenes/`, `martial-arts/`, `key-visuals/`에 유형대로 두고 기존 assets.json에 등록한다. 원본 이미지가 제공되지 않아 실제 등록0이며 fixture는 검수 전용이다.

UI Artwork는 projection의 선택만 받고 lazy/async 로드한다. 미등록이면 아무 이미지 영역도 만들지 않으며 로드 실패는 해당 이미지를 감추고 원래 서술·선택을 보존한다. 미발생 사건이나 미인지 원격 결말을 장면 그림으로 출력하지 않는다. 텍스트 대비/모바일 크기·용량·캐시·디코드 비용을 도입 때 확인한다. 최적화 전후 파일과 가공 조건은 REGISTRY에 남긴다. 현재 도입 이미지0, 미래 아트 대화 제작물도 파일·확정 근거·권리 확인 전에는 실제 사용으로 세지 않는다.
