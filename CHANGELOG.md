# CHANGELOG

문서 버전·코드 버전·저장 버전을 구분한다. 확인 가능한 Git·결정·검수 기록만 사용한다. 실제 검증의 정본은 [IMPLEMENTATION_STATUS](docs/IMPLEMENTATION_STATUS.md)다.

## 문서 v1.1 — 2026-11-27

- 기존20문서를 소스·데이터·테스트와 대조해 현재 구현/장기 목표 및 구현/검증 상태를 분리했다.
- 최초33개 결정, 후속 결정과 원문 기록을 보존하고 대체된 제품 표현·AI 단계·UI 기준을 SUPERSEDED로 연결했다.
- P1.0~P3의13단계 로드맵을 적용했다. NPC_AUTONOMY·CONTENT_GUIDELINES·PLAYTEST_PROTOCOL과 이 변경 이력을 신설했다.
- 실제 v2 저장·이관·스케줄러·공통 행동·사건 구조와14편/31정의의 집계를 기록했다. once_pair, 성장·사망·장면 규칙 불일치는 미확정/미충족으로 남겼다.
- 이번 재검증: typecheck PASS, 단위/통합99/99, build PASS, Chromium E2E19/19. 최소30분 사용자 플레이는 NOT RUN이다.
- 게임·UI·콘텐츠·저장 스키마·테스트·lockfile·폰트 고지는 변경하지 않는다. 검증이 재생성한 추적 산출물도 감사 전 내용으로 보존한다.

이는 제품 공개 릴리스나 새 세이브 버전이 아니다. 이번 문서 commit은 위 기록을 담으며 최종 hash와 원격 일치 여부는 작업 완료 보고에 남긴다.

## 확인 가능한 코드 기준 — 2026-11-27

[`2c311f0`](https://github.com/HSJUNGISME/murim/commit/2c311f0f6342996aaf433259edc159111786d0b0), `Initialize MURIM playable TRPG through P1.3`가 Git main의 최초 코드 commit이다. package0.1.0, 저장v2, UI/UX V2를 포함한다.

포함 범위는 사천3거점·2시작·D20·명령·IndexedDB, 당소연 분기·지연 정보·다중 배역 서신, 공통 행동/UI V2, 고정5/가변15NPC와 자율 일정·4자동 원고다. 이는 현재 코드에서 확인한 범위이며 각 P1 단계 전체 완료를 선언하지 않는다.

기존 구현 현황에는 P1.1/P1.2 작업일2026-11-26, P1.3 작업일2026-11-27과 단계별 테스트 기록이 있다. 해당 기록은 [이전 현황 보관본](docs/archive/IMPLEMENTATION_STATUS_before_v1.1.md)에 보존한다. **단계별 독립 Git commit이나 tag는 없으므로 이를 실제 Git 릴리스 날짜/버전으로 재구성하지 않는다.** 82/82·16/16 및 종전99/99·19/19 수치는 당시 문서 기록이며 이번 직접 실행 결과와 분리한다.

NPC 효용·간격·원고 비율·가격·성장·특성 밸런스는 DRAFT다. 프로젝트 전체에 별도 오픈소스 라이선스를 추가하지 않고 Pretendard의 기존 OFL/저작권을 유지한다. 원격 코드 동기화와 웹게임 배포는 구분한다.
