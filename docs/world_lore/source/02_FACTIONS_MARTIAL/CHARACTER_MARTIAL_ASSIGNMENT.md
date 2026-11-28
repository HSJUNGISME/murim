# MURIM — CHARACTER MARTIAL ASSIGNMENT

- Version: 1.0 / 2026-11-27
- Owner: WORLD & LORE / W05
- Content status: DRAFT (기존 확정 설정·실행 계약 보존)
- Implementation: 신규 미구현 / 검증 NOT RUN(게임); 문서 참조 검수 별도
- Repository baseline: `HSJUNGISME/murim@1e0aa839a437baf9b62d7745b655e9693ba1f953`
- W04 sources: CHARACTER_INDEX.md v0.1, CHARACTER_PROFILES_ALL_100.md v1.0 및 개별 100인 시트, TRAIT_LIBRARY.md v1.0.

## 1. 배정 계약
100인 모두의 무학적 역할과 초기 경지 후보를 작성했다. 경지는 **세계관 확장 시나리오의 DRAFT**이며 현행 값/게임 밸런스가 아니다. 무공 목록은 해당 인물의 생애에서 습득 이력을 검토할 후보(보유 확정 아님), 학습 목록은 향후 개방 후보(실제 해금 아님). 고정 5명의 현행 `createGame()` 초기 상태는 realm=0, qi=maxQi=3, martial={} 이며 아래 제안으로 덮어쓰지 않는다. 기존 전수 규칙도 유지. 실제 인물의 7능력치·숙련 수치·생일·최대 내공·체력·적성·전수권은 이 파일에서 확정하지 않는다. W04의 선천 적성 후보와 실제 학습을 구분한다. 신규 무공을 부여하려면 선행 조건, 나이, 현재 건강, 실제 이전 학습·전수자·출처를 보강해야 한다. 범인도 생업·무공 외 기예가 뛰어날 수 있다. 미성년자에게 전투 임무를 강요하지 않는다.

## 2. 경지 배분
| 경지 | 기존 장기 가안 | 신규 초기 후보 |
|---|---|---|
| 범인 | 28 | 33 |
| 삼류 | 22 | 16 |
| 이류 | 20 | 20 |
| 일류 | 15 | 17 |
| 절정 | 8 | 8 |
| 초절정 | 4 | 4 |
| 화경 | 2 | 2 |
| 현경 | 1 | 0 |
| 생사경 | 0 | 0 |

이전 수량을 기계적으로 맞추지 않았다. 기존 가안의 현경 1명은 초기 배정하지 않고 고경지의 희소성을 유지한다. 범인 33명은 상업·기예·교육·민간 생업 비중을 존중한 결과이며, 2명의 화경 후보(혜원·위천명)와 4명의 초절정 후보는 장기 수련을 가정한 서사적 제안으로 추가 근거·밸런스 검토가 필수다. 게임 내 수명·반로환동·검기·호신강기·돌파 효과는 임의로 부여하지 않는다.

## 3. 100인 배정표
### 사천

| 문서 ID/인물 | 나이·성향/Tier | 경지 후보 | 소속/연결 검토 | W04 적성 후보 (원문) | 습득 이력 후보 | 향후 학습 후보 | 배정 이유 |
|---|---|---|---|---|---|---|---|
| NPC-001 당소연 | 18·여 / 선 / S | 삼류 | tang | `medicine_gift` 의재 | 당가운기법 (`tang_breath`), 세류보 (`willow_step`), 벽독심법 (`detox_breath`) | 소매암기술 (`sleeve_art`) | 의재·세밀한 손기술; 독공은 가문의 요구이지 본인 선택이나 습득 사실이 아님 |
| NPC-002 청무 | 54·미정 / 선 / S | 초절정 | qingcheng | 미정 / 추가 근거 필요 | 산문보 (`steps`), 청풍검 (`sword`), 청성심법 (`qing_breath`), 회류검 (`qing_stream`), 운령보 (`qing_cloud`), 송근정공 (`qing_pine`) | — | 산문 전승과 장기간 지도 경험; 상위 경지는 신규 제안, 실제 기존 전수 조건 보존 |
| NPC-003 진무결 | 23·미정 / 중도 / S | 일류 | huashan | `sword_gift` 검재 | 평산권 (`fist`), 낙매검법 (`plum_sword`), 화령심법 (`huashan_spring`), 잔령검 (`huashan_ridge`) | 청설검결 (`huashan_clear`) | 방문 검객의 기초 권리와 검술 수련; 화산 귀환·상위 전수 미정 |
| NPC-004 서연 | 24·미정 / 중도 / S | 이류 | escort_chengdu | 미정 / 추가 근거 필요 | 표국도법 (`escort_blade`), 강호호신술 (`road_guard`) | 유로도 (`common_blade`) | 호송 실무와 동료 보호, 생활비 때문에 수련 시간이 제한됨 |
| NPC-005 한석 | 61·미정 / 선 / S | 삼류 | clinic_chengdu | 미정 / 추가 근거 필요 | 기초토납 (`breathing`) | — | 의술 중심의 호흡 전수자; 의원 능력을 무공 고경지와 혼동하지 않음 |
| NPC-006 유진 | 22·남 / 선 / A | 이류 | — | 미정 / 추가 근거 필요 | 행검 (`common_sword`), 강호호신술 (`road_guard`) | 기초토납 (`breathing`) | 전란 후 검술과 응급 처치 경험; 보호와 이탈 중심, 정식 계보 미정 |
| NPC-008 백설 | 24·여 / 선 / A | 삼류 | — | `apt_smith` 야장재 | 강호호신술 (`road_guard`), 정신외공 (`common_body`) | — | 척후 생활과 수리 기예 중심; 전투보다 생존·지형 대응 |
| NPC-018 당유리 | 17·여 / 중도 / A | 범인 | tang | `apt_mechanics` 기관재 | — | 기초토납 (`breathing`), 세류보 (`willow_step`) | 17세 수리 견습; 기관재와 병기 제작은 전투 숙련이 아님 |
| NPC-021 단하 | 13·남 / 선 / B | 범인 | — | 미정 / 추가 근거 필요 | — | 기초토납 (`breathing`) | 13세 일상 심부름과 돌봄; 비전투적 호흡 교육만 후보 |
| NPC-029 오산덕 | 44·남 / 중도 / B | 범인 | — | `apt_animal` 조련재 | — | 정신외공 (`common_body`) | 농경·조련의 숙련, 힘과 인내가 무공 숙련은 아님 |
| NPC-031 홍매 | 21·여 / 선 / A | 삼류 | haomen 주변 | 미정 / 추가 근거 필요 | 강호호신술 (`road_guard`) | 소영보 (`haomen_shadow`) | 골목에서 살아온 경험, 기초 이탈; 정식 정보 조직 소속 미정 |
| NPC-036 미련 | 21·여 / 악 / S | 이류 | black_sichuan | 미정 / 추가 근거 필요 | 협로권 (`black_short`), 강호호신술 (`road_guard`) | 정신외공 (`common_body`) | 흑도 실전과 조직 생존, 권력은 경지와 별개 |
| NPC-037 당문혁 | 52·남 / 악 / S | 절정 | tang | 미정 / 추가 근거 필요 | 당가운기법 (`tang_breath`), 소매암기술 (`sleeve_art`), 벽독심법 (`detox_breath`), 청맥운기 (`tang_meridian`), 미영보 (`tang_shadow`) | 봉맥독결 (`tang_venom`), 연사수 (`tang_thread`) | 장기간 의약당 활동과 정밀 무학; 직책과 위험 전승권 확정 아님 |
| NPC-038 윤소백 | 19·남 / 선 / A | 삼류 | qingcheng | 미정 / 추가 근거 필요 | 산문보 (`steps`), 청풍검 (`sword`) | 청성심법 (`qing_breath`) | 19세 기초 수련 및 동문 도움, 청성심법의 실제 학습 별도 |
| NPC-039 정혜 | 47·여 / 선 / B | 일류 | emei | 미정 / 추가 근거 필요 | 연등검 (`emei_lamp`), 청로보 (`emei_path`), 잔등심법 (`emei_mind`) | — | 순례와 보호 수련 경험; 지역 확장 및 전수자 승인 필요 |
| NPC-040 고태원 | 38·남 / 악 / A | 이류 | black_sichuan 업무 연계 | 미정 / 추가 근거 필요 | 협로권 (`black_short`), 강호호신술 (`road_guard`) | — | 채무 추심 실전, 미련과 같은 방파라는 가정 금지 |
| NPC-041 장세복 | 49·남 / 악 / B | 범인 | — | `merchant_gift` 상재 | — | 강호호신술 (`road_guard`) | 약재 중개와 가격 협상 중심, 전투 역량 부여 근거 부족 |
| NPC-042 문채령 | 35·여 / 선 / B | 범인 | — | 미정 / 추가 근거 필요 | — | 기초토납 (`breathing`) | 산파·의술 보조, 의료 행위를 무공으로 대체하지 않음 |
| NPC-043 이소만 | 31·여 / 중도 / B | 범인 | — | 미정 / 추가 근거 필요 | — | 강호호신술 (`road_guard`) | 객잔 운영 중심, 고객 안전은 계약·실제 상황의 문제 |
| NPC-044 하명수 | 66·남 / 중도 / B | 절정 | — | 미정 / 추가 근거 필요 | 행검 (`common_sword`), 강호호신술 (`road_guard`), 기초토납 (`breathing`) | — | 은거한 전직 낭인의 장기 경험; 고령과 현재 건강 상태 별도 |

### 하남

| 문서 ID/인물 | 나이·성향/Tier | 경지 후보 | 소속/연결 검토 | W04 적성 후보 (원문) | 습득 이력 후보 | 향후 학습 후보 | 배정 이유 |
|---|---|---|---|---|---|---|---|
| NPC-016 황보천화 | 28·여 / 중도 / S | 절정 | alliance 협력 | `apt_unarmed` 권장재 / `apt_strategy` 책략재 | 평산권 (`fist`), 정신외공 (`common_body`), 행검 (`common_sword`) | 보문장 (`shaolin_palm`) | 어린 시절부터 인정받은 무학과 지휘 경험; 구체 출신 무맥 미정, 소림 전수 미정 |
| NPC-027 마도혜 | 33·여 / 중도 / A | 이류 | alliance 협력 | `apt_smith` 야장재 / `apt_mechanics` 기관재 | 강호호신술 (`road_guard`), 행검 (`common_sword`) | 정신외공 (`common_body`) | 병기 관리·검수와 기본 실전 경험을 분리; 군림하는 검사 아님 |
| NPC-045 혜원 | 63·남 / 선 / S | 화경 | shaolin | `apt_unarmed` 권장재 | 정종공 (`shaolin_bell`), 보문장 (`shaolin_palm`), 석문장법 (`shaolin_staff`) | — | 장기간 수행 및 전승, 화경은 희귀한 상위 후보일 뿐 지도자 직위로 자동 배정하지 않음 |
| NPC-046 남궁정 | 50·남 / 악 / S | 초절정 | namgung | `apt_strategy` 책략재 / `apt_rhetoric` 언재 | 벽천검 (`namgung_sky`), 청천공 (`namgung_breath`), 정극검결 (`namgung_axis`) | — | 가문 검맥 원로 후보의 장기 수련; 명분·정치 능력과 별도 |
| NPC-047 남궁서린 | 22·여 / 중도 / A | 이류 | namgung | `sword_gift` 검재 | 벽천검 (`namgung_sky`), 청천공 (`namgung_breath`) | 정극검결 (`namgung_axis`) | 검술 경쟁과 독립적 성취; 절학은 자동 전수하지 않음 |
| NPC-048 법진 | 29·남 / 선 / B | 일류 | shaolin | `apt_unarmed` 권장재 | 보문장 (`shaolin_palm`), 석문장법 (`shaolin_staff`), 기초토납 (`breathing`) | 정종공 (`shaolin_bell`) | 무승 수련과 구호 보호, 상위 심법 전수 별도 |
| NPC-049 백진호 | 42·남 / 악 / B | 삼류 | alliance | `apt_letters` 문재 / `apt_strategy` 책략재 | 강호호신술 (`road_guard`) | 행검 (`common_sword`) | 명부 실무가 중심인 무인; 행정 영향력과 전투 경지 분리 |
| NPC-050 염철수 | 36·남 / 악 / B | 삼류 | black_henan | `merchant_gift` 상재 | 강호호신술 (`road_guard`) | 협로권 (`black_short`) | 도박장 운영과 자기 방어; 다른 지역 방파의 무공 자동 습득 금지 |
| NPC-051 구원택 | 58·남 / 악 / B | 범인 | merchant_grain | `merchant_gift` 상재 / `apt_strategy` 책략재 | — | — | 곡물 상단과 자산의 영향력 중심 |
| NPC-052 임채운 | 26·남 / 선 / B | 범인 | — | 미정 / 추가 근거 필요 | — | 강호호신술 (`road_guard`) | 나루터 노동과 구조 경험; 전문 무학 근거 없음 |
| NPC-053 채복희 | 57·여 / 중도 / B | 범인 | — | `merchant_gift` 상재 | — | — | 장터 생업과 생활 경험 중심 |
| NPC-054 유경한 | 40·남 / 중도 / A | 삼류 | — | `apt_letters` 문재 | 행검 (`common_sword`), 강호호신술 (`road_guard`) | 묵정검 (`zhongnan_record`) | 전직 문파 서기·낭인, 과거 문파 정체 및 서고 전수권 미정 |

### 섬서

| 문서 ID/인물 | 나이·성향/Tier | 경지 후보 | 소속/연결 검토 | W04 적성 후보 (원문) | 습득 이력 후보 | 향후 학습 후보 | 배정 이유 |
|---|---|---|---|---|---|---|---|
| NPC-015 석무강 | 34·남 / 악 / A | 일류 | forest 연계 | `apt_unarmed` 권장재 | 정암권 (`forest_hold`), 산개부 (`forest_axe`), 정신외공 (`common_body`) | — | 광산 노동·경비 경험, 신체 힘과 위계에 의존; 동일 산채 단정 금지 |
| NPC-019 철만복 | 37·남 / 선 / B | 범인 | — | `apt_smith` 야장재 | — | 강호호신술 (`road_guard`) | 야금과 수리의 경험; 무공을 요구하지 않는 장인 |
| NPC-025 진범철 | 31·남 / 중도 / S | 일류 | — | `bright` 영민 / `apt_martial_theory` 무리 통찰 | 기초토납 (`breathing`), 행검 (`common_sword`), 평산권 (`fist`) | 묵정검 (`zhongnan_record`) | 무리 통찰과 비교 연구; 독자 무학 창안은 미완성 연구로 보존 |
| NPC-055 악정언 | 56·남 / 악 / S | 초절정 | huashan | `apt_strategy` 책략재 | 낙매검법 (`plum_sword`), 잔령검 (`huashan_ridge`), 청설검결 (`huashan_clear`), 화령심법 (`huashan_spring`) | — | 오랜 문파 활동과 검맥 전승; 원로 후보와 상위 경지 독립 검증 |
| NPC-056 악소담 | 21·여 / 선 / A | 이류 | huashan | `sword_gift` 검재 | 낙매검법 (`plum_sword`), 화령심법 (`huashan_spring`) | 잔령검 (`huashan_ridge`) | 성실한 검술 수련 및 동문 교류; 상위 검결은 미래 후보 |
| NPC-057 진학문 | 39·남 / 악 / B | 일류 | zhongnan | 미정 / 추가 근거 필요 | 묵정검 (`zhongnan_record`), 삼문합진 (`zhongnan_array`), 기초토납 (`breathing`) | 수진심법 (`zhongnan_calm`) | 규율 담당 무인의 실전·협력 경험; 진법의 동료 실제 필요 |
| NPC-058 허명도 | 46·남 / 중도 / B | 일류 | zhongnan | `apt_letters` 문재 | 묵정검 (`zhongnan_record`), 수진심법 (`zhongnan_calm`) | 삼문합진 (`zhongnan_array`) | 서고 기록과 장기 도가 수련; 진법 협력/지도 권한 미정 |
| NPC-059 전귀성 | 45·남 / 악 / B | 이류 | forest 연계 | `merchant_gift` 상재 | 정암권 (`forest_hold`), 강호호신술 (`road_guard`) | — | 산채 통행권과 경비 경험, 석무강과 조직·계보 별개 |
| NPC-060 심무옥 | 53·남 / 중도 / B | 범인 | — | `apt_smith` 야장재 | — | 정신외공 (`common_body`) | 야금·광석 감별, 무기 제작 숙련과 사용 숙련 분리 |
| NPC-061 연복남 | 32·남 / 선 / B | 범인 | — | `apt_plants` 초목재 | — | — | 우물·공동체 관리가 핵심 역량 |

### 강남

| 문서 ID/인물 | 나이·성향/Tier | 경지 후보 | 소속/연결 검토 | W04 적성 후보 (원문) | 습득 이력 후보 | 향후 학습 후보 | 배정 이유 |
|---|---|---|---|---|---|---|---|
| NPC-020 묵월 | 25·여 / 중도 / B | 범인 | — | `apt_letters` 문재 | — | — | 석공·문예 중심, 과거 수감 경험은 무공 근거가 아님 |
| NPC-024 라소철 | 25·여 / 중도 / B | 범인 | — | `apt_mechanics` 기관재 / `apt_smith` 야장재 | — | — | 선박·철재 기술 중심; 수리 안전이 전투 능력보다 중요 |
| NPC-032 상관아린 | 33·여 / 중도 / A | 범인 | — | `merchant_gift` 상재 / `apt_rhetoric` 언재 | — | 기초토납 (`breathing`) | 후원·감식·상업 역량 중심, 재능주의가 무공을 보장하지 않음 |
| NPC-062 모용경 | 34·남 / 악 / A | 일류 | murong | `apt_strategy` 책략재 / `apt_rhetoric` 언재 | 조영검 (`murong_mirror`), 유경심법 (`murong_breath`) | 환류검결 (`murong_change`) | 교섭과 가문 무학 교육 후보; 외부 검술 복제 불가 |
| NPC-063 설비홍 | 27·여 / 악 / B | 삼류 | haomen 연계 | `apt_rhetoric` 언재 | 강호호신술 (`road_guard`) | 소영보 (`haomen_shadow`) | 정보 거래와 이탈 경험; 실제 분회 가입·전수 미정 |
| NPC-064 허상균 | 48·남 / 악 / S | 범인 | merchant_jiangnan | `merchant_gift` 상재 / `apt_strategy` 책략재 | — | — | 상업·재정 권력 중심; 무공 없이도 핵심 인물 가능 |
| NPC-065 유란 | 30·여 / 선 / A | 범인 | merchant_textile | `merchant_gift` 상재 | — | 기초토납 (`breathing`) | 직물 생업·공정한 거래, 무학은 선택 가능한 미래 |
| NPC-066 오지명 | 37·남 / 중도 / B | 범인 | — | `merchant_gift` 상재 / `apt_letters` 문재 | — | — | 서적 유통과 진위 확인; 책 소지 자체가 무공 습득 아님 |
| NPC-067 염은조 | 44·여 / 선 / B | 범인 | — | `apt_mechanics` 기관재 | — | — | 의지·보조기 제작과 사용자 적응, 치료나 전투 숙련 별도 |
| NPC-068 주연지 | 23·여 / 중도 / B | 범인 | — | `apt_letters` 문재 | — | — | 필사·문예, 무공 원고를 읽어도 자동 습득 금지 |

### 호북

| 문서 ID/인물 | 나이·성향/Tier | 경지 후보 | 소속/연결 검토 | W04 적성 후보 (원문) | 습득 이력 후보 | 향후 학습 후보 | 배정 이유 |
|---|---|---|---|---|---|---|---|
| NPC-069 현진 | 60·남 / 선 / S | 초절정 | wudang | 미정 / 추가 배정 없음 | 회명심법 (`wudang_cycle`), 유환검 (`wudang_circle`), 유운보 (`wudang_cloud`) | — | 오랜 지도와 수행, 부상 경험 때문에 상태 제한 별도 |
| NPC-070 탁원명 | 41·남 / 악 / A | 일류 | wudang | `merchant_gift` 상재 | 유운보 (`wudang_cloud`), 유환검 (`wudang_circle`) | 회명심법 (`wudang_cycle`) | 외무 업무와 기본 무학, 후원권은 상위 전수권 아님 |
| NPC-071 소운학 | 24·남 / 중도 / B | 이류 | wudang | 미정 / 추가 배정 없음 | 유운보 (`wudang_cloud`), 기초토납 (`breathing`) | 회명심법 (`wudang_cycle`), 유환검 (`wudang_circle`) | 성실한 기초 수련, 산문 밖 삶은 독립적 선택 |
| NPC-072 초여진 | 33·여 / 선 / B | 이류 | wudang 협력 | 미정 / 추가 배정 없음 | 강호호신술 (`road_guard`), 유로도 (`common_blade`) | 유운보 (`wudang_cloud`) | 호위 실무와 계약, 무당 협력만으로 정식 입문 불가 |
| NPC-073 방무길 | 35·남 / 악 / A | 일류 | black_xiangyang | 미정 / 추가 배정 없음 | 갈류도 (`black_xiang`), 강호호신술 (`road_guard`) | — | 집행인 실전 경험과 과잉 무력의 위험, 악 성향 보정 없음 |
| NPC-074 강비원 | 28·여 / 중도 / B | 일류 | — | `apt_blade` 도재 | 유로도 (`common_blade`), 강호호신술 (`road_guard`) | 횡주보 (`waterway_deck`) | 여행과 호위에서 쌓은 실전 도법, 무당·수로채 가입 미정 |
| NPC-075 곽부상 | 45·남 / 악 / B | 범인 | — | `merchant_gift` 상재 | — | — | 운송 중개와 장부 중심, 무력 대신 계약 영향력 |
| NPC-076 도금희 | 68·여 / 선 / B | 범인 | — | 미정 / 추가 배정 없음 | — | 기초토납 (`breathing`) | 찻집과 여행자 돌봄, 노년 생활형 수련만 선택 후보 |

### 청해·서역

| 문서 ID/인물 | 나이·성향/Tier | 경지 후보 | 소속/연결 검토 | W04 적성 후보 (원문) | 습득 이력 후보 | 향후 학습 후보 | 배정 이유 |
|---|---|---|---|---|---|---|---|
| NPC-014 은리 | 18·여 / 중도 / A | 이류 | western_guard 교류 | `apt_archery` 궁재 | 성로궁 (`western_bow`), 강호호신술 (`road_guard`) | 사행보 (`western_step`) | 척후 궁수, 시야와 독립적인 호송; 고륜의 부하·사제 확정 아님 |
| NPC-035 도연비 | 26·여 / 중도 / S | 삼류 | ind_cult_west | `apt_rhetoric` 언재 | 기초토납 (`breathing`) | 중문권 (`ind_west`) | 설법과 의식의 집중; 카리스마와 실제 무학 분리 |
| NPC-077 위천명 | 59·남 / 악 / S | 화경 | heaven_cult | `apt_strategy` 책략재 | 묵천공 (`heaven_void`), 흑월장 (`heaven_palm`), 칠문검해 (`heaven_record`) | — | 교단 핵심 무인 및 장기간 생존 경험; 화경 가안, 교주·천마 칭호 미확정 |
| NPC-078 소무연 | 32·여 / 선 / A | 일류 | heaven_cult | `medicine_gift` 의재 | 귀맥정공 (`heaven_mend`), 강호호신술 (`road_guard`), 기초토납 (`breathing`) | — | 의술과 무학을 함께 수련한 후보, 의술 숙련과 전투 경지 분리 |
| NPC-079 백연각 | 36·남 / 중도 / B | 이류 | heaven_cult | `apt_letters` 문재 | 칠문검해 (`heaven_record`), 기초토납 (`breathing`) | 묵천공 (`heaven_void`) | 기록·전승 담당의 기초 무학, 상위 심법 문서 접근≠습득 |
| NPC-080 담수혁 | 43·남 / 악 / B | 일류 | 독립 마도 미정 | `apt_unarmed` 권장재 | 평산권 (`fist`), 정신외공 (`common_body`), 강호호신술 (`road_guard`) | 중문권 (`ind_west`) | 집행인 실전 경험; 도연비와 동일 교단이라는 가정 금지 |
| NPC-081 고륜 | 47·남 / 악 / A | 절정 | western_guard | `merchant_gift` 상재 | 성로궁 (`western_bow`), 유로도 (`common_blade`), 강호호신술 (`road_guard`) | — | 교역로 무력 집단 수장·호송 경험; 길 독점과 전투는 별개 |
| NPC-082 사디라 | 40·여 / 선 / B | 이류 | western_guard 교류 | `apt_strategy` 책략재 | 사행보 (`western_step`), 강호호신술 (`road_guard`) | — | 길잡이와 수련 경험, 지도자·집단 소속은 미정 |

### 하북

| 문서 ID/인물 | 나이·성향/Tier | 경지 후보 | 소속/연결 검토 | W04 적성 후보 (원문) | 습득 이력 후보 | 향후 학습 후보 | 배정 이유 |
|---|---|---|---|---|---|---|---|
| NPC-009 곽소령 | 26·여 / 중도 / B | 이류 | military | `apt_plants` 초목재 | 초령보 (`military_step`), 진열창 (`military_spear`) | 강호호신술 (`road_guard`) | 군문 척후 경험, 임무별 부대 교습 검증 필요 |
| NPC-012 소청 | 16·여 / 중도 / B | 범인 | military | 미정 / 추가 배정 없음 | — | 초령보 (`military_step`), 강호호신술 (`road_guard`) | 16세 수련생, 안전한 기초 교육 및 관찰; 전투 임무 강제 금지 |
| NPC-083 팽도준 | 37·남 / 악 / A | 절정 | peng | `apt_blade` 도재 | 절령도 (`peng_ridge`), 진호도 (`peng_guard`), 후토공 (`peng_breath`) | — | 가문 외무 무인과 장기간 수련 후보; 직계 후계/가주 아님 |
| NPC-084 임정철 | 46·남 / 선 / B | 이류 | court | `apt_strategy` 책략재 | 정문봉 (`court_staff`), 강호호신술 (`road_guard`) | — | 포두의 제압·조사 경험, 무학과 공적 권한 분리 |
| NPC-085 유세곤 | 55·남 / 악 / B | 범인 | court | `merchant_gift` 상재 | — | — | 세무 장부와 행정 권력, 직접 전투력 근거 부족 |
| NPC-086 정호각 | 31·남 / 악 / B | 이류 | black_hebei | `apt_unarmed` 권장재 | 평산권 (`fist`), 강호호신술 (`road_guard`), 정신외공 (`common_body`) | — | 사설 경비·용역 경험, 공권력이나 가문 전수권 없음 |

### 호남

| 문서 ID/인물 | 나이·성향/Tier | 경지 후보 | 소속/연결 검토 | W04 적성 후보 (원문) | 습득 이력 후보 | 향후 학습 후보 | 배정 이유 |
|---|---|---|---|---|---|---|---|
| NPC-010 적연화 | 20·여 / 중도 / S | 이류 | waterway 독립 교류 | `apt_unarmed` 권장재 | 쇄파장 (`waterway_wave`), 강호호신술 (`road_guard`) | 횡주보 (`waterway_deck`) | 수로 투사의 실전 경험; 모련과 사승/소속 관계 강제하지 않음 |
| NPC-023 설아 | 14·여 / 중도 / A | 범인 | — | `apt_mechanics` 기관재 | — | — | 14세 기관술 견습; 장치 제작 재능을 무공으로 간주하지 않음 |
| NPC-028 하유수 | 29·남 / 중도 / B | 범인 | — | `apt_animal` 조련재 | — | 횡주보 (`waterway_deck`) | 어촌 양식 노동과 수상 이동 능력; 수로채 가입 강제 금지 |
| NPC-033 이연 | 22·여 / 중도 / A | 범인 | — | `merchant_gift` 상재 | — | 횡주보 (`waterway_deck`) | 수운 거래와 질서 유지; 선박 노동·운항과 무공 분리 |
| NPC-087 모련 | 34·여 / 선 / A | 이류 | waterway | 미정 / 추가 배정 없음 | 쇄파장 (`waterway_wave`), 횡주보 (`waterway_deck`) | — | 구호 책임과 수로 실무, 전투보다 보호에 집중 |
| NPC-088 혈담 | 45·남 / 악 / B | 삼류 | blood_cult | `apt_rhetoric` 언재 | 기초토납 (`breathing`) | 적의공 (`blood_rite`), 홍문음결 (`blood_echo`) | 설법과 교리 중심; 상위 무학 사용·전수 근거 없음 |

### 산동

| 문서 ID/인물 | 나이·성향/Tier | 경지 후보 | 소속/연결 검토 | W04 적성 후보 (원문) | 습득 이력 후보 | 향후 학습 후보 | 배정 이유 |
|---|---|---|---|---|---|---|---|
| NPC-011 방금란 | 25·여 / 중도 / B | 삼류 | military | 미정 / 추가 배정 없음 | 진열창 (`military_spear`), 강호호신술 (`road_guard`) | — | 군영 취사와 기초 전투 경험; 주된 생업은 취사 |
| NPC-089 송만리 | 39·남 / 중도 / A | 일류 | escort_shandong | `apt_strategy` 책략재 | 연행도 (`escort_long`), 강호호신술 (`road_guard`) | — | 표두의 호송 경험과 신용, 성도 표국과 별개 |
| NPC-090 구양혁 | 35·남 / 악 / B | 일류 | — | `apt_blade` 도재 | 유로도 (`common_blade`), 강호호신술 (`road_guard`) | 연행도 (`escort_long`) | 고용 무인 경험, 계약이 전수권을 자동 부여하지 않음 |
| NPC-091 진옥순 | 53·여 / 선 / B | 범인 | — | 미정 / 추가 배정 없음 | — | — | 공동 창고·생업과 자원 관리 중심 |
| NPC-092 하무진 | 48·남 / 악 / B | 일류 | — | 미정 / 추가 배정 없음 | 행검 (`common_sword`), 강호호신술 (`road_guard`) | — | 파문 후 경비 경험, 옛 문파와 비급의 실제 출처 미정 |

### 운남·남만

| 문서 ID/인물 | 나이·성향/Tier | 경지 후보 | 소속/연결 검토 | W04 적성 후보 (원문) | 습득 이력 후보 | 향후 학습 후보 | 배정 이유 |
|---|---|---|---|---|---|---|---|
| NPC-017 오빈 | 17·남 / 중도 / B | 범인 | southern_network 교류 | `apt_animal` 조련재 | — | 임록보 (`south_forest`) | 17세 산촌 견습; 수렵과 조련 중심, 감독하 기초 보법만 후보 |
| NPC-022 옥대희 | 29·여 / 중도 / A | 삼류 | southern_network 교류 | `medicine_gift` 의재 / `apt_plants` 초목재 | 기초토납 (`breathing`) | 청맥운기 (`tang_meridian`), 귀맥정공 (`heaven_mend`) | 의원·경맥 연구, 다른 계보의 실제 교류와 허가 필요; 의술 별도 |
| NPC-030 안소화 | 18·여 / 선 / A | 범인 | southern_network 교류 | `apt_plants` 초목재 | — | 기초토납 (`breathing`) | 약초 재배 및 돌봄, 의술/무공은 별도 교육 필요 |
| NPC-093 목청사 | 42·여 / 중도 / B | 범인 | southern_network 교류 | `apt_plants` 초목재 | — | 기초토납 (`breathing`) | 약재 감별·산지 지식, 의술/무공과 분리 |
| NPC-094 나흑목 | 50·남 / 악 / S | 절정 | ind_yunnan | `apt_strategy` 책략재 | 암엽심법 (`ind_yun`), 목령장 (`ind_yun_staff`), 강호호신술 (`road_guard`) | — | 약재 기반 문파 수장 후보, 장기간 수련과 권력은 별개 |

### 북방·새외

| 문서 ID/인물 | 나이·성향/Tier | 경지 후보 | 소속/연결 검토 | W04 적성 후보 (원문) | 습득 이력 후보 | 향후 학습 후보 | 배정 이유 |
|---|---|---|---|---|---|---|---|
| NPC-007 노백산 | 43·남 / 중도 / B | 이류 | frontier_riders 교류 | `apt_animal` 조련재 / `apt_archery` 궁재 | 원야궁술 (`rider_bow`), 강호호신술 (`road_guard`) | 사행보 (`western_step`) | 수렵·조련의 경험, 기마 집단 정식 소속 및 전수 출처 미정 |
| NPC-095 설한령 | 26·여 / 중도 / S | 절정 | ice_palace | `sword_gift` 검재 | 한명심법 (`ice_core`), 답설보 (`ice_step`) | 설광검 (`ice_sword`) | 계승자 후보와 검재; 절학은 상위 검증 이후, 지도자 자동 승계 없음 |
| NPC-096 묵르칸 | 48·남 / 악 / S | 절정 | frontier_riders | `apt_strategy` 책략재 | 원야궁술 (`rider_bow`), 풍야도 (`rider_blade`), 강호호신술 (`road_guard`) | — | 기마 공동체 지도자 후보, 실제 기마·전투 상태 별도 |
| NPC-097 설무라 | 38·여 / 선 / A | 이류 | frontier_riders 교류 | `apt_animal` 조련재 | 원야궁술 (`rider_bow`), 강호호신술 (`road_guard`) | 풍야도 (`rider_blade`) | 조련과 호위 경험, 묵르칸 소속·사제 확정 금지 |
| NPC-098 아르겐 | 30·남 / 중도 / B | 삼류 | frontier_riders 교류 | `apt_rhetoric` 언재 | 강호호신술 (`road_guard`) | 사행보 (`western_step`) | 안내·통역 및 기초 호신, 타 지역 계보 접촉 별도 |

### 감숙

| 문서 ID/인물 | 나이·성향/Tier | 경지 후보 | 소속/연결 검토 | W04 적성 후보 (원문) | 습득 이력 후보 | 향후 학습 후보 | 배정 이유 |
|---|---|---|---|---|---|---|---|
| NPC-013 양희 | 28·여 / 선 / A | 범인 | military 과거 | `apt_mechanics` 기관재 | — | 강호호신술 (`road_guard`) | 전역 후 재건 기예 중심; 과거 군영 경험이 현재 무공 습득을 보장하지 않음 |
| NPC-026 비유현 | 27·남 / 중도 / B | 삼류 | — | `apt_letters` 문재 | 강호호신술 (`road_guard`) | 행검 (`common_sword`) | 추방 이후 독립 생계와 호신; 기존 문파와 무학 정체 미정 |
| NPC-034 소니령 | 18·여 / 선 / A | 범인 | — | `apt_mechanics` 기관재 | — | 강호호신술 (`road_guard`) | 개척지 생활·재건 작업 중심, 여행 호신은 선택 사항 |
| NPC-099 유철림 | 44·남 / 중도 / A | 일류 | — | 미정 / 추가 배정 없음 | 유로도 (`common_blade`), 강호호신술 (`road_guard`) | 개관권 (`kongtong_pass`) | 은퇴 호위의 오랜 경험, 공동파 출신 확정 금지 |
| NPC-100 담우령 | 33·여 / 악 / B | 삼류 | ind_gansu | `apt_rhetoric` 언재 | 기초토납 (`breathing`), 강호호신술 (`road_guard`) | 귀로권 (`ind_gan`) | 포섭·교섭 중심, 구호나 가입을 무공 습득 조건으로 강제하지 않음 |

## 4. 선행·출처 확인 대기
다음은 무공 원리상 선행 후보가 해당 인물의 초기 습득 후보 목록에 명시되지 않은 사례이다. 누락을 자동 보충하지 않는다. 기초가 동등한 경우를 포함해 W04 생애 이력 및 전승 자격을 보강한 후 실제 습득을 판단한다. 아래 목록이 없더라도 학습 경로가 확정된 것은 아니다.

| 인물 | 상위 후보 | 선행 학습/동등성 검토 대기 |
|---|---|---|
| NPC-003 진무결 | 화령심법 | 기초토납 |
| NPC-006 유진 | 행검 | 기초토납 |
| NPC-008 백설 | 정신외공 | 기초토납 |
| NPC-009 곽소령 | 진열창 | 강호호신술 |
| NPC-009 곽소령 | 초령보 | 강호호신술 |
| NPC-010 적연화 | 쇄파장 | 평산권 |
| NPC-015 석무강 | 산개부 | 강호호신술 |
| NPC-015 석무강 | 정신외공 | 기초토납 |
| NPC-015 석무강 | 정암권 | 평산권 |
| NPC-016 황보천화 | 정신외공 | 기초토납 |
| NPC-016 황보천화 | 행검 | 기초토납 |
| NPC-027 마도혜 | 행검 | 기초토납 |
| NPC-036 미련 | 협로권 | 평산권 |
| NPC-037 당문혁 | 미영보 | 세류보 |
| NPC-039 정혜 | 연등검 | 기초토납 |
| NPC-039 정혜 | 잔등심법 | 기초토납 |
| NPC-039 정혜 | 청로보 | 기초토납 |
| NPC-040 고태원 | 협로권 | 평산권 |
| NPC-045 혜원 | 보문장 | 평산권 |
| NPC-045 혜원 | 석문장법 | 강호호신술 |
| NPC-045 혜원 | 정종공 | 기초토납 |
| NPC-046 남궁정 | 벽천검 | 기초토납 |
| NPC-046 남궁정 | 청천공 | 기초토납 |
| NPC-047 남궁서린 | 벽천검 | 기초토납 |
| NPC-047 남궁서린 | 청천공 | 기초토납 |
| NPC-048 법진 | 보문장 | 평산권 |
| NPC-048 법진 | 석문장법 | 강호호신술 |
| NPC-054 유경한 | 행검 | 기초토납 |
| NPC-055 악정언 | 화령심법 | 기초토납 |
| NPC-056 악소담 | 화령심법 | 기초토납 |
| NPC-058 허명도 | 묵정검 | 기초토납 |
| NPC-058 허명도 | 수진심법 | 기초토납 |
| NPC-059 전귀성 | 정암권 | 평산권 |
| NPC-062 모용경 | 유경심법 | 기초토납 |
| NPC-062 모용경 | 조영검 | 기초토납 |
| NPC-069 현진 | 유운보 | 기초토납 |
| NPC-069 현진 | 회명심법 | 기초토납 |
| NPC-070 탁원명 | 유운보 | 기초토납 |
| NPC-070 탁원명 | 유환검 | 회명심법 |
| NPC-077 위천명 | 묵천공 | 기초토납 |
| NPC-077 위천명 | 칠문검해 | 기초토납 |
| NPC-080 담수혁 | 정신외공 | 기초토납 |
| NPC-083 팽도준 | 절령도 | 표국도법 |
| NPC-083 팽도준 | 진호도 | 강호호신술 |
| NPC-083 팽도준 | 후토공 | 기초토납 |
| NPC-086 정호각 | 정신외공 | 기초토납 |
| NPC-087 모련 | 쇄파장 | 평산권 |
| NPC-087 모련 | 횡주보 | 강호호신술 |
| NPC-089 송만리 | 연행도 | 표국도법 |
| NPC-092 하무진 | 행검 | 기초토납 |
| NPC-094 나흑목 | 암엽심법 | 기초토납 |
| NPC-095 설한령 | 한명심법 | 기초토납 |

## 5. 기존 5인에 대한 명시적 충돌 처리
- 청무: 산문보·청풍검·청성심법 전수의 현재 구현은 유지. 초절정 등은 lore-only 후보.
- 진무결: 평산권의 실제 전수는 유지하고 낙매검법의 미개방 상태를 변경하지 않는다.
- 서연: 표국도법 전수에 seo_choice 결과 인지 조건 유지, 강호호신술 미개방 유지.
- 한석: 기초토납 전수와 약초20 초기값 유지. 의술과 무공 경지는 별개.
- 당소연: 기존 4종의 카탈로그 전수자 참조는 유지하되 모두 미개방. 소매암기술의 보유·전수권과 독공의 진로는 독립적으로 검토하며 원래의 당소연 개인 서사와 동의를 우선한다.

[현재 게임 초기화 소스](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/src/engine/game.ts) / [카탈로그](https://github.com/HSJUNGISME/murim/blob/1e0aa839a437baf9b62d7745b655e9693ba1f953/src/data/martial_catalogue.json).
