# MURIM — ASSET REGISTRY

<a id="risu-wuxia"></a>
## Risu 무협 첨부 선택 적용 · 2026-11-30

현재 **174 WebP /90,419,952bytes /19연결 이미지·26조건**이다. 기존173개/ID·메타데이터/연결25개를 보존하고, 새 출처의 m015 한 장을 추가했다. 픽셀 표현을 필수로 두지 않는 최신 사용자 결정 ASSET-03을 적용한다.

| 항목 | 실제 기록 |
|---|---|
| 출처 | 사용자 제공 ‘무림 속으로 DLC 통팩.risum’의 `PL_pharmacy` |
| 원본 식별 | 패키지 SHA-256 및 전체 구조 검사는 [분석 기록](docs/references/risu-wuxia-audit.json), 이미지 SHA/해상도/크기는 `artwork/Asset_Registry.json` m015가 정본 |
| 제작자/라이선스 | 모듈 메타데이터에 제작자/개별 라이선스 미기재. 사용자가 이번 두 자료의 직접 사용·Public GitHub 재배포권 확보를 확인. 특정 외부 라이선스나 최초173개 권리를 추정 확장하지 않음 |
| 권리/크레딧 | `artwork/rights.json.additionalSources`의 risu-wuxia-20261130, 대상 m015. 카드 제작자 toxinmayo는 카드 메타데이터이며 이 DLC 그림의 제작자로 임의 표기하지 않음. 이 문서·런타임 manifest에 출처/권리 연결 |
| 원본/가공 | 1280×720,226,184bytes. RPack 바이트 치환 해제 뒤 원본 WebP 무변환 복사. 재압축/크롭/색 변경0, 추가 편집 권한 추정0 |
| 실제 용도 | 낮6~18시·성도·인지한 활성 `g1_blank_prescription` 현장. 배역 생존/위치/일정 검사를 통과할 때만 약방 내부로 표시. 성도 전경·밤·먼 곳의 서신/종료 장면에 재사용하지 않음 |
| 관리 | `assets:discover` 제안→별도 입력 Registry→`assets:import`의 불변 스냅샷→mappings→sync/verify. 생성 manifest/보고서 직접 편집0. 출처별 권리의 누락/중복을 거절 |
| 성능/검수 | 새 배경 약221KiB, 현재 장면에서만 로드. 실제 브라우저 디코딩/비율·PC/모바일·404 fallback 결과는 IMPLEMENTATION_STATUS REF를 참조. 저속망/실기기 종합 성능 NOT RUN |

DLC 전체14,196개와 카드494개 참조를 런타임 등록 수로 세지 않는다. 추가 배경 표본 `PL_forest_bamboo`/`PL_ferry_crossing`은 시각 대조했으나 기존 방문 그림을 덮어쓰지 않고 후속 장면 후보로 남겼다. 원본 패키지/자동화/외부 고유 인물은 저장소에 복사하지 않았다. 상세 충돌/적용은 [분석서](docs/references/RISU_WUXIA_ANALYSIS.md)를 따른다.


## G2 Narrative V4 적용

기존173 WebP 원본·18이미지/25조건·권리/검수 이력을 유지한다. 새 장 화면은 기존 조건으로 선정된 실제 현재 장소/사건 배경과 근거리 생존 인물의 초상을 재사용한다. 현재 장면의 배경은 우선 로딩하고 본문과 선택을 보존하며, 초상/배경의 원본 비율을 바꾸거나 재압축하지 않는다. 새 등록/추가 매핑0이며 이미지 수량을 맞추기 위해 장면이나 인물을 새로 만들지 않는다. 실제 검증은 IMPLEMENTATION_STATUS G2를 따른다.


## G1 선택 적용 · 2026-11-29

173원본/기존 ID·권리·검수 이력·90193768바이트와 WebP 해상도/비율을 보존했다. 기존15이미지22바인딩에 m001_0(버드나무 나루), m012_0(청성 죽림 정자), m004_0(성도 물웅덩이 동굴)의 실제 visit Fact 조건3개를 추가해 **18이미지/25바인딩**이다. 각각 실제 확인한 배경 이미지에 맞는 거점 내 낮 왕복 장면으로 연결하며 고유 캐릭터 디자인을 정의하지 않는다. 신규 이미지 제작/재압축/외부 취득0이다.

입력은 artwork/mappings.json이며 assets:sync가 src/data/assets.json 및 docs/artwork 보고서를 생성한다. 개별 경로/해시/메타데이터 정본은 기존 Registry/rights를 사용하고 이 문서에서 복제 관리하지 않는다. 동굴을 비급 보상/새 지역으로 만들지 않는다. 실제 검수 결과는 IMPLEMENTATION_STATUS/G1-G01과 정상 브라우저 경로로 구분한다.

외부 시각·음향 에셋의 선정 기준과 실제 사용 목록의 정본이다. 기준일 2026-11-28. 최신 이미지 도입 결과는 아래 Artwork v1.1을 따른다. 운영 결정은 [ART-01 / ASSET-01~02](docs/DECISION_LOG.md), 화면 기준은 [UI_DESIGN_SYSTEM](docs/UI_DESIGN_SYSTEM.md)을 따른다. 개발 라이브러리는 package.json/lockfile에서 관리하며 이 목록의 게임 에셋 수량과 구분한다.

## 디자인 기준과 권한

핵심 인물의 고유 외형과 디자인은 **ART DIRECTION Branch에서 확정한 설정을 우선**한다. 확인 가능한 원본은 [ART DIRECTION 대화](https://chatgpt.com/c/6b08f7da-c968-83e8-89a2-63ba234aa19b)다. 이는 현재 저장소의 Git 브랜치 이름이 아니다. 도입 시 확정된 인물별 자료·버전·승인 근거를 대조하고 이 목록에 연결한다. 이번에 조회된 메시지는 배경 시안 분류에 관한 내용으로, 핵심 인물별 최종 디자인 전체를 확인한 상태는 아니다. 미확인 외형을 새로 정의하거나 대화 속 시안을 실제 사용 파일로 집계하지 않는다.

외부 이미지·아이콘·텍스처·폰트·애니메이션·BGM·효과음은 완성도와 개발 효율을 높일 경우 적극 활용한다. 외부 에셋 활용 자체에 별도 사용자 승인을 요구하지 않는다. 기존 확정 캐릭터 디자인이나 아트 디렉션을 변경하는 경우에는 변경 내용과 근거를 별도로 검토한다.

## 도입과 기록

1. 기존 아트 디렉션·인물 디자인·UI 색/서체/장면 중심 가독성과 용도를 대조한다.
2. 제작자 공식 배포처의 해당 버전 라이선스로 **공개 웹게임 사용과 Public GitHub 저장소의 파일 재배포 모두** 허용되는지 확인한다. 필요한 수정·편집·변환·음원 가공도 별도로 확인한다. 단순 무료 다운로드나 구매 사실만으로 재배포 가능하다고 판단하지 않는다.
3. 저작권 고지·라이선스 파일·필수 크레딧을 보존한다. 원출처/제작자/권리 문서/버전/취득일/로컬 경로/사용 위치/가공/크레딧 위치를 기록한다. 출처나 권리가 미확인인 후보는 사용 중으로 표시하거나 공개 저장소에 추가하지 않는다. 에셋별 권리가 프로젝트 전체 라이선스를 정하지 않는다.
4. 원본·배포 파일 크기, 해상도/길이/형식, 로딩 전략과 모바일 메모리·렌더링/전송 비용을 확인한다. 실제 플레이에서 읽기·조작·로딩에 주는 영향을 검증하고 결과/미검증을 구분한다. 자동재생 음향·움직임을 도입하면 음소거·일시정지·모션 감소와 접근성도 검토한다.
5. 도입/변경 시 아래 목록과 IMPLEMENTATION_STATUS의 실제 검증을 갱신한다. 사용 종료 파일과 기존 고지는 이력/배포 요구에 맞게 관리한다.

신규 항목 필드: ID, 사용/후보/종료 상태, 종류/이름/버전, 제작자, 원출처와 직접 배포 파일, 라이선스/조건/검토일, 웹 사용/저장소 재배포/가공 가능 여부, 로컬 파일/해시/크기, 사용 위치, 가공 내역, 고지 위치, 디자인 기준 자료, 성능 검증·한계. 후보와 실제 사용 수량을 합산하지 않는다.

## 사용 중 — EXT-FONT-001

| 항목 | 기록 |
|---|---|
| 이름·종류·버전 | Pretendard Variable · 웹폰트 · v1.3.9 (공식 배포 파일과 바이트 일치 확인) |
| 제작자·권리자 | Kil Hyung-jin / orioncactus. Copyright (c) 2021. 라이선스 원문의 고지 유지 |
| 공식 출처 | [Pretendard v1.3.9](https://github.com/orioncactus/pretendard/tree/v1.3.9), [배포 폰트](https://github.com/orioncactus/pretendard/blob/v1.3.9/packages/pretendard/dist/web/variable/woff2/PretendardVariable.woff2) |
| 라이선스·검토일 | [SIL OFL 1.1 공식 배포 고지](https://github.com/orioncactus/pretendard/blob/v1.3.9/LICENSE) · 2026-11-27 대조 |
| 웹 사용·공개 저장소 재배포 | 허용. 소프트웨어와 함께 배포할 때 저작권 고지와 라이선스 동봉. 폰트 단독 판매 금지 |
| 수정·가공 | OFL 조건으로 허용. 수정본의 Reserved Font Name ‘Pretendard’ 사용에는 권리자의 명시적 서면 허가가 필요. 수정본도 OFL 유지, 저자 이름을 무단 보증/홍보에 사용하지 않음 |
| 로컬 파일 | [PretendardVariable.woff2](public/fonts/PretendardVariable.woff2) · 2,057,688 bytes (약 1.96 MiB) |
| SHA256 | `9599f12fd42fc0bce1cd50b47a0c022e108d7aa64dd0d1bb0ed44f3282d900b4` |
| 고지 파일 | [public/fonts/OFL.txt](public/fonts/OFL.txt) · 4,418 bytes · SHA256 `d31ddd9f2bed32fd7e302a205cf2380ba0de6529152d239ef99cfb6f261bfc04` |
| 사용 위치·정합성 | [src/ui/style.css](src/ui/style.css)의 @font-face 및 기본 서체. 현대적 한국어 텍스트 UI 기준에 부합. 武林 로고의 기존 serif 유지 |
| 가공·취득 이력 | 기존 포함 파일을 그대로 유지. 이번 가공 없음. 공식 v1.3.9 바이너리·LICENSE와 각각 바이트/해시 일치. 최초 취득일은 기존 기록만으로 확정하지 않음 |
| 로딩·성능 | 같은 출처 `/fonts/PretendardVariable.woff2`, WOFF2 variable 100~900, font-display:swap. 외부 폰트 서버 불필요. 단일 약2MB 전송 비용 존재. 로드/적용 E2E 검증과 저속망/실기기 성능 측정은 구분 |

이번 정책 작업에서 기존 폰트와 OFL 파일을 변경하지 않았다. 웹 사용·재배포·가공 조건은 위 공식 라이선스에 근거한다. 2026-11-27 공식 v1.3.9 배포본과 기존 바이너리·고지를 각각 바이트/해시 대조하여 일치를 확인했다. 검증 결과는 IMPLEMENTATION_STATUS에도 기록한다.

## 수량과 비외부 항목 (2026-11-27 이력)

현재 게임에 포함된 외부 에셋은 **폰트 1종**, 해당 바이너리 1개·라이선스 고지 1개다. 외부 이미지·아이콘·텍스처·애니메이션·BGM·효과음은 각각 0종이다. 새 도입은 0종이다.

사천 지도는 [Atlas.tsx](src/ui/Atlas.tsx)의 저장소 자체 SVG 구성이다. 武林 로고 serif와 시스템 폴백 서체는 사용자 환경에서 렌더링하며 폰트 파일을 동봉하지 않는다. 검수 PNG는 게임 화면 증거로, 런타임 그래픽 에셋이나 ART DIRECTION의 확정 초상으로 집계하지 않는다. 대화 속 생성 이미지의 다운로드·도입·권리 검증은 이번 작업에 포함하지 않는다.

## P1.4D 연결 결과 (2026-11-27)

시각 방향은 [ART_DIRECTION](docs/ART_DIRECTION.md), 인물별 초기 콘셉트와 최종 외형 미확인은 [CHARACTER_DESIGN_BIBLE](docs/CHARACTER_DESIGN_BIBLE.md), 메타데이터/실제 장면 표시/fallback은 [ASSET_GUIDELINES](docs/ASSET_GUIDELINES.md)가 관리한다. 이 문서의 선정/권리 정본과 기존 승인 정책은 유지한다. 추가 외부 에셋0, 등록 이미지0이며 기존 Pretendard 파일·OFL은 보존했다. 이미지404 검증은 테스트 manifest fixture로 실제 사용/권리 확인된 에셋에 포함하지 않는다. 현재 약2MB 폰트와735kB 이상JS의 로딩 비용은 IMPLEMENTATION_STATUS에 기록하며 저속망/실기기 성능은 미검증이다.

## P1.5 적용 환경 (2026-11-28)

5개 표시 유형(초상/대표/장소/서사 장면/Key Visual)의 실제 UI 슬롯과 생존·장소·인지·유형 조건, 로딩 실패 텍스트 fallback을 연결했다. asset-inbox는 Git 제외, public/art 유형별 폴더를 준비했다. 이번 전달 자료는 WORLD & LORE 문서이며 실제 이미지 파일은 제공되지 않아 assets.json 등록0, 신규 외부 에셋0을 유지한다. 테스트의 인라인1픽셀 PNG/manifest는 화면 연결 확인용이며 확정 디자인/실제 도입 이미지로 집계하지 않는다.


## Artwork v1.1

**2026-11-28 사용자 제공 173개 WebP 전체를 활용 후보로 등록했다.** 이전 등록0 기록은 각 단계의 이력이다. EVENT124 / MAP14 / PORTRAIT35, 총90,193,768bytes(86.02MiB). 제작자명·제작 도구·별도 라이선스 원문은 미제공이다. 사용자는 이173개의 **MURIM 웹게임 사용 및 Public GitHub 원본 파일 재배포 허용** 질문에 “응”으로 확인했다. 이 사용자 확인을 권리 근거로 기록하며 외부 플랫폼의 특정 라이선스나 프로젝트 전체 오픈소스 라이선스를 추정하지 않는다. 이번 가공은 **WebP 무변환 바이트 복사**뿐이며 추가 편집/가공 권한은 확인하지 않았다. 후속 새 이미지에 이 확인을 자동 확장하지 않는다.

- 원본 출처/이전 경로/Asset ID/검수 등급·이력/해시/크기/해상도의 정본: [artwork/Asset_Registry.json](artwork/Asset_Registry.json). 원본 파일은 asset-inbox에 그대로 보존하며 Git 제외한다.
- 권리 확인 상세/대상 ID: [artwork/rights.json](artwork/rights.json). 이 절이 선정·권리 정책의 정본이며 JSON은 확인 범위를 기계적으로 검사한다. 제작자/도구 미제공과 사용자 확인에 의한 재배포를 구분한다.
- 실제 바인딩과 콘텐츠 의존성: [artwork/mappings.json](artwork/mappings.json). 검수 등급을 이유로 후보에서 제외하지 않는다. `auto_apply:false`와 REVIEW를 유지한 채 이번 명시적 통합에서 선택한 연결만 `usage:enabled`로 생성한다. 최종 외형의 CANON 승격이나 성별·소속 변경이 아니다.
- 보존 이력: artwork/imports의 SHA-256 이름 JSON은 입력의 바이트 그대로인 불변 스냅샷이다. [입력 CSV](docs/artwork/source-v1.1/Asset_Registry.csv)와 [제공 검수 원문](docs/artwork/source-v1.1/Artwork_Review.md)도 수정하지 않는 근거 자료다. 편집할 두 번째 Registry로 운영하지 않는다. 이전 HOLD라는 **이력 문자열**은 보존하지만 HOLD 폴더를 만들지 않는다.
- 생성물: src/data/assets.json, [개별 매핑 보고서](docs/artwork/MAPPING_REPORT.md), [파일 대조 결과](docs/artwork/verification.json). 직접 이중 편집하지 않는다. public/art/{scenes,locations,characters}/{Asset ID}/{SHA-256}.webp는 콘텐츠 주소 경로이며 충돌 시 덮어쓰기를 거절한다. 기존 martial-arts/key-visuals 경로를 유지한다.

실제 표시 연결은 **15이미지/22바인딩**이다. MAP5개(3거점 전경, 약방·교류회 배경)와 기존5인에 대한 PORTRAIT10개(시간대별 초상·대표 그림)를 사용한다. 초상은 source의 ID 후보를 사용하는 REVIEW 표현이며 최종 identity lock을 대신하지 않는다. 당소연의 의원 견습 대표 그림에는 실제 직업 조건을 둔다. 서연은 낮/밤, 진무결의 붉은 달 그림은 밤에만 선택한다. 현재 생존·이동·위치·인지/사건 단계도 재검사한다. 원본 초상1122×1402의 전 영역을 contain으로 표시하여 정사각형 강제 크롭을 제거했다.

나머지 **158개(EVENT124 / MAP9 / PORTRAIT25)**는 파일도 배포 경로에 준비된 활용 후보다. 개별 요구 조건은 매핑 보고서에 기록했다. EVENT124개는 특정 얼굴/복식·장소·상황을 포함하므로 현 사건에 무조건 덮어씌우지 않는다. 실제 배역과 이미지의 정체성/행위가 맞는 장면 바인딩 또는 콘텐츠 확장이 필요하다. 미활성 인물24장과 미배정 인물1장을 기존 가변 NPC에 임의 배정하지 않았다. 인질/강요/친밀/미성년/사망 장면은 실제 상태·상호 의사·인지·표현 정책과 함께 검토한다. 새 인물/새 거점/사건을 구현했다고 집계하지 않는다. 신규 Key Visual0, 원본 폰트/OFL 변경0.

### 증분 운영

1. 새 WebP를 asset-inbox/event, map, portrait 아래에 추가한다. 원본을 삭제·덮어쓰기·재압축하지 않는다.
2. `npm run assets:discover`로 미등록 파일의 다음 ID/해시/해상도 제안을 asset-inbox/Registration_Proposal.json에 만든다. 이는 자동 세계관 배정/권리 승인이 아니다. 기존 ID는 재발급하지 않는다.
3. 제작 출처·설명·검수 이력·권리 확인을 보충한 입력 Registry(JSON, assets 배열)를 준비하고 `npm run assets:import -- 입력경로`를 실행한다. 기존 레코드는 그대로 유지하며 신규 ID만 병합한다. 동일 ID의 메타데이터/바이트 변경은 거부한다. 변경판은 새 ID와 별도 이전 ID 참조/이력으로 추가한다. 입력의 원래 필드는 스냅샷에 보존한다. 원본 Registry에 없는 신규 파일도 제안→메타데이터 보완→import 순서로 등록 가능하다.
4. 새 자료에 대한 별도 권리 근거와 대상ID를 rights.json에 기록한다. 최초173개 확인을 새 자료의 권리로 간주하지 않는다. 권리 대상에서 빠진 파일은 sync가 공개 경로로 복사하기 전에 거절한다. 실제 타깃/상황 바인딩은 mappings.json에서만 편집한다. 신규 항목은 기본적으로 바인딩 없는 활용 후보로 추가된다.
5. `npm run assets:sync`로 검증 후 바이트 복사/manifest/보고서를 재생성한다. `npm run assets:verify`로 원본·배포본을 대조한다. inbox 없는 checkout도 배포본으로 검증 가능하며 명시적으로 `npm run assets:verify -- --public`을 사용할 수 있다. Node 기본 모듈만 쓰며 신규 의존성0이다.
6. 기본 검수/관련 E2E와 공개 전 민감정보·권리/변경 범위를 확인하고 의미 단위 commit/push한다. 이력/원본을 초기화하지 않는다.

메타데이터 점검에서 EXIF0·XMP1(e056, 방향 속성)을 확인했으며 해당 XMP의 회사/이메일/개인 경로/토큰 패턴0이다. 원본 메타데이터를 제거하거나 변환하지 않았다. 전체 디코드/PC·모바일 표시의 실제 결과는 IMPLEMENTATION_STATUS 및 [브라우저 디코드 집계](docs/artwork/browser-decode.json)에 기록한다. 모든 파일을 배포 가능한 경로에 두되 게임에서173개를 preload하지 않는다. 현재 선택된 그림만 lazy/async 로드하고 실패 시 원래 텍스트·선택을 유지한다. 원본 PNG 부재로 PNG→WebP 화질·ICC 일치/변환 손실의 독립 재검증은 NOT RUN이다. 연락 시트 수준 전체 구도 검토와 전 해상도 픽셀별 미세 검수는 구분한다. 저속망·실기기·종합 메모리/성능은 NOT RUN이며 원본90MB의 배포 용량 비용이 있다.


### P2.3 선택 대조 (2026-11-29)

현재 등록173/표시15/조건22를 유지한다. e009/e010은 실제 절벽·돌파 배역/시간, e033/e048/e111은 실제 동굴/책 소유/진입, e034/e038은 내공 전이와 배역 외형, e099는 미구현 주화입마, e109는 출산자/동반자/신생아의 실제 외형/장소 일치가 필요하다. 이번 공개 projection에는 이 조건을 확정할 세부 장소/외형/내공 전이 모델이 없으므로 자질 발견·환생의 일반 그림으로 전용하지 않았다. **신규 바인딩0**이며 기존158후속 후보와 매핑 제안/검수 이력을 그대로 보존한다. 얼굴/행위가 다른 이미지를 억지로 적용하기 위한 세계 설정 추가는 하지 않는다. 실제 해당 장면과 배역 정보가 구현되는 단계에서 mappings.json→assets:sync/verify 절차를 따른다. Registry/원본 수정·재압축·외부 다운로드0이다.

이번 UI 보완은 기존 초상/대표 이미지의 eager 로딩·load 뒤 표시뿐이다. 이미지 미등록/오류는 텍스트와 선택을 막지 않는다. 기존 Pretendard/OFL과 권리 근거를 유지한다.
