# MURIM — ASSET REGISTRY

외부 시각·음향 에셋의 선정 기준과 실제 사용 목록의 정본이다. 기준일 2026-11-27. 운영 결정은 [ART-01 / ASSET-01~02](docs/DECISION_LOG.md), 화면 기준은 [UI_DESIGN_SYSTEM](docs/UI_DESIGN_SYSTEM.md)을 따른다. 개발 라이브러리는 package.json/lockfile에서 관리하며 이 목록의 게임 에셋 수량과 구분한다.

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

## 수량과 비외부 항목

현재 게임에 포함된 외부 에셋은 **폰트 1종**, 해당 바이너리 1개·라이선스 고지 1개다. 외부 이미지·아이콘·텍스처·애니메이션·BGM·효과음은 각각 0종이다. 새 도입은 0종이다.

사천 지도는 [Atlas.tsx](src/ui/Atlas.tsx)의 저장소 자체 SVG 구성이다. 武林 로고 serif와 시스템 폴백 서체는 사용자 환경에서 렌더링하며 폰트 파일을 동봉하지 않는다. 검수 PNG는 게임 화면 증거로, 런타임 그래픽 에셋이나 ART DIRECTION의 확정 초상으로 집계하지 않는다. 대화 속 생성 이미지의 다운로드·도입·권리 검증은 이번 작업에 포함하지 않는다.

## P1.4D 연결 결과 (2026-11-27)

시각 방향은 [ART_DIRECTION](docs/ART_DIRECTION.md), 인물별 초기 콘셉트와 최종 외형 미확인은 [CHARACTER_DESIGN_BIBLE](docs/CHARACTER_DESIGN_BIBLE.md), 메타데이터/실제 장면 표시/fallback은 [ASSET_GUIDELINES](docs/ASSET_GUIDELINES.md)가 관리한다. 이 문서의 선정/권리 정본과 기존 승인 정책은 유지한다. 추가 외부 에셋0, 등록 이미지0이며 기존 Pretendard 파일·OFL은 보존했다. 이미지404 검증은 테스트 manifest fixture로 실제 사용/권리 확인된 에셋에 포함하지 않는다. 현재 약2MB 폰트와735kB 이상JS의 로딩 비용은 IMPLEMENTATION_STATUS에 기록하며 저속망/실기기 성능은 미검증이다.

## P1.5 적용 환경 (2026-11-28)

5개 표시 유형(초상/대표/장소/서사 장면/Key Visual)의 실제 UI 슬롯과 생존·장소·인지·유형 조건, 로딩 실패 텍스트 fallback을 연결했다. asset-inbox는 Git 제외, public/art 유형별 폴더를 준비했다. 이번 전달 자료는 WORLD & LORE 문서이며 실제 이미지 파일은 제공되지 않아 assets.json 등록0, 신규 외부 에셋0을 유지한다. 테스트의 인라인1픽셀 PNG/manifest는 화면 연결 확인용이며 확정 디자인/실제 도입 이미지로 집계하지 않는다.
