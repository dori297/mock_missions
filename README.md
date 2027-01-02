# mock_missions

리워드 앱테크 미션 자동화·파싱·브라우저 제출 흐름을 **실제 적립·어뷰징 위험 없이** 안전하게 테스트하기 위한 정적 모의 미션 모음입니다.

- GitHub Pages로 호스팅되는 순수 정적 HTML 페이지입니다.
- 개인정보·토큰·외부 요청이 없습니다.
- 실제 네이버 적립/리워드와 무관한 **테스트·디버깅 전용** 페이지입니다.

## 배포 주소

- 메인: https://dori297.github.io/mock_missions/
- 개별 미션: `https://dori297.github.io/mock_missions/<사이트>/<번호>/`

## 구성 파일

| 파일 | 설명 |
|---|---|
| [`index.html`](./index.html) | 전체 미션 카드 목록 (30건) |
| [`decoy.html`](./decoy.html) | 새 탭으로 열리는 모의 검색 결과 페이지(테스트용, 외부 요청 없음) |
| [`assets/mock-gates.css`](./assets/mock-gates.css) · [`assets/mock-gates.js`](./assets/mock-gates.js) | 30건 공통 모바일 게이트 스타일·스크립트 |
| [`SHORT_LINKS.md`](./SHORT_LINKS.md) | 단축링크·원본 URL·테스트 정답 정리표 |
| [`short_links.txt`](./short_links.txt) | 단축주소 30개 (한 줄에 하나씩, 복붙용) |
| [`short_links_real_intent.txt`](./short_links_real_intent.txt) | `?real_intent=1` 호환 단축주소 10개 (한 줄에 하나씩, 복붙용 / 2027-01-02부터 전 30건 기본 intent라 예전 호환용) |
| [`short_links_closed.txt`](./short_links_closed.txt) | `?state=closed` 마감 단축주소 대표 10건 + rewardspace `?state=closed_after_copy` 1건 (한 줄에 하나씩, 복붙용) |
| [`closed_links.txt`](./closed_links.txt) | 전 30건 `?state=closed` / `?state=quota` / `?state=already` (+ rewardspace `?state=closed_after_copy`) 전체 URL (복붙용) |
| `<사이트>/<번호>/index.html` | 개별 모의 미션 페이지. 페이지 안 `#mock-mission-data` JSON에 `answer`·`accept` 값이 들어 있습니다. |

## 모바일 게이트 재현 구조

실전 모바일 자동화 흐름과 최대한 비슷하게 30개 페이지에 공통 게이트(안내 모달 → 복사하기 → 새 탭 모의 검색 결과 + 앱 실행 유도 → 입력란 활성화 → 정답 제출)를 적용했습니다.

| 플랫폼 | 게이트 흐름 |
|---|---|
| jsolcompany (#01·13·14·25) | 1단계 안내 모달(`건너뛰고 시작`/×) → `검색어 복사하기` 클릭 시 입력란 활성화 → `미션 하러 가기`(보조) 클릭 시 새 탭 + 앱 실행 유도 배너 |
| rewardmost (#02·15·16·18·21·23·27) | 안내 모달(`건너뛰고 시작`/×) → `검색어 복사하기` → `미션 하러 가기` 버튼 활성화 → 클릭 시 새 탭 + 앱 실행 유도 모달(`네이버 앱으로 이동`/`취소`/`웹에서 계속`) + 입력란 활성화 |
| rewardspace (#03·10) · rewardlab (#11·17·20·29) · toktokquiz (#12·26) · cashplanbv (#07·08) · luckio (#09) | 안내 모달(`건너뛰기`) → `키워드 복사하기` → `미션 하러 가기` → 새 탭 + 앱 실행 유도 모달 → 입력란 활성화 |
| quizclick (#22·28) · keywordquiz (#24·30) | 안내 모달 → `키워드 복사하기` → `검색하러 가기` 선클릭 필수 → 새 탭 + 앱 실행 유도 모달 → 입력란 활성화 |
| crescendo (#04·05·06·19) | 3단계 튜토리얼(`다음 →`/`건너뛰기`/×) → `검색어 복사하기` → `미션 시작하기` → 새 탭 + 앱 실행 유도 모달(`네이버 앱에서 열기`/`취소`/`웹에서 계속하기`) → 입력란 활성화 |

- **기본값으로 30건 모두 `intent://` 링크가 붙습니다.** 앱 진입 버튼(`#go-btn`, `<a href="intent://...">`)과 앱 실행 유도 모달·배너의 버튼 모두 모바일 실사이트처럼 실제 앱을 실행합니다. 외부 요청은 없고, 앱이 없으면 `S.browser_fallback_url`로 모의 `decoy.html`이 열립니다.
- 실제 앱 실행 없이 모의 토스트/모달만 테스트하려면 `?no_intent=1`(또는 `?real_intent=0`)을 붙입니다. 예전 `?real_intent=1` 주소는 그대로 호환되며 기본값과 동일하게 동작합니다.
- `decoy.html?q=<검색어>&platform=<사이트>&mission=<번호>&it=<map|search>` : 새 탭에 열리는 모의 검색 결과 페이지. `q` 대신 `keyword` 파라미터도 받습니다. 상단 "네이버 앱에서 보기 / 웹에서 계속" 배너(`?no_intent=1`이면 모의 모달), "원래 미션 탭으로 돌아가세요" 안내와 `window.close()` 시도 버튼이 있습니다.
- 모바일 폭(≤600px)에서는 제출 버튼이 하단 고정 바가 되고 터치 영역은 44px 이상입니다. `navigator.clipboard` 실패는 조용히 통과하며, history/bfcache 복귀 시에도 게이트 상태가 유지됩니다.

### `intent://` 동작 방식 (2027-01-02 정비)

- 대상 앱은 미션 유형에 따라 갈립니다: 지도 계열(`jsolcompany`·`rewardspace`·`crescendo`의 findRoad/findBusStop/sv4·`cashplanbv`·`rewardmost` nplace_*·`rewardlab` nplace_*·`quizclick` NAVER_PLACE_*·`keywordquiz` NAVER_PLACE_*)은 **네이버 지도 앱**(`package=com.nhn.android.nmap`), 나머지 검색·쇼핑 계열은 **네이버 앱**(`package=com.nhn.android.search`).
- 형식:
  - 검색: `intent://search.naver.com/search.naver?query=<검색어>#Intent;scheme=https;package=com.nhn.android.search;S.browser_fallback_url=<decoy URL>;end`
  - 지도: `intent://map.naver.com/p/search/<검색어>?query=<검색어>#Intent;scheme=https;package=com.nhn.android.nmap;S.browser_fallback_url=<decoy URL>;end`
- 앱 진입 버튼(`#go-btn`)은 복사하기 클릭 후 활성화되며 `href`에 위 `intent://` URL이 들어갑니다(자동화가 `href`의 `query=`·`q=`에서 검색어를 추출할 수 있음). 앱 실행 유도 모달·배너·`decoy.html`의 "네이버 앱에서 보기" 버튼에도 같은 링크가 붙습니다.
- `?state=...`·`?reset=1`·`?real_intent=1` 조합 호환은 그대로입니다(예: `?no_intent=1&state=closed`).

## 가상미션 목록 (30건)

| # | 단축링크 | intent1단축주소 | 사이트 | 유형 | 정답 | 마감 주소(`?state=closed`) |
|---|---|---|---|---|---|---|
| 1 | https://is.gd/4UDPKm | https://is.gd/uVtymG | jsolcompany | `nplace_quiz2` (명소 걸음 수) | `954` | https://is.gd/4FPKtG<br>https://dori297.github.io/mock_missions/jsolcompany/1/?state=closed |
| 2 | https://is.gd/P7QJjb | https://is.gd/CJHsdP | rewardmost | `nplace_quiz_bus_stop` (정류장 거리) | `110` | https://is.gd/X5VV1H<br>https://dori297.github.io/mock_missions/rewardmost/2/?state=closed |
| 3 | https://is.gd/v57o35 | https://is.gd/fOWaU8 | rewardspace | `NEW_ALLDAY_LANDMARK` (세 번째 명소 도보) | `783` | https://is.gd/y6P52q<br>https://dori297.github.io/mock_missions/rewardspace/3/?state=closed |
| 4 | https://is.gd/WXzBlj | https://is.gd/v5Qq0E | crescendo | `findRoad` (길찾기) | `104` | https://is.gd/iFBxa3<br>https://dori297.github.io/mock_missions/crescendo/4/?state=closed |
| 5 | https://is.gd/fHhCUm | - | crescendo | `findBusStop` (버스정류장 URL) | `https://m.place.naver.com/place/1852160056/location?filterType=%EC%97%85%EC%B2%B4&filter=transportation` | https://dori297.github.io/mock_missions/crescendo/5/?state=closed |
| 6 | https://is.gd/409mQR | - | crescendo | `sv4` (저장+주변정류장 URL) | `https://m.place.naver.com/place/1254425064/location?filterType=%EC%97%85%EC%B2%B4&filter=transportation` | https://dori297.github.io/mock_missions/crescendo/6/?state=closed |
| 7 | https://is.gd/C1vAUJ | https://is.gd/CFcW4a | cashplanbv | `NAVER_PLACE_ATTRACTION_DISTANCE_QUIZ` (명소 걸음 수) | `1898` | https://is.gd/DI7TWV<br>https://dori297.github.io/mock_missions/cashplanbv/7/?state=closed |
| 8 | https://is.gd/swK8mz | - | cashplanbv | `NAVER_PLACE_MENU_PRICE_QUIZ` (메뉴가격) | `19000` | https://dori297.github.io/mock_missions/cashplanbv/8/?state=closed |
| 9 | https://is.gd/fT22m7 | https://is.gd/XYqNz2 | luckio | `find_n_shopping_tags` (쇼핑 태그) | `소형히터` | https://is.gd/Dzn7Le<br>https://dori297.github.io/mock_missions/luckio/9/?state=closed |
| 10 | https://is.gd/a5dB8H | - | rewardspace | `NEW_ALLDAY_LANDMARK` (두 번째 명소 도보) | `8600` | https://dori297.github.io/mock_missions/rewardspace/10/?state=closed |
| 11 | https://is.gd/z79yic | https://is.gd/I93ynH | rewardlab | `nshop_quiz` (상품번호 앞 5자리) | `12662` | https://is.gd/ZUqb8b<br>https://dori297.github.io/mock_missions/rewardlab/11/?state=closed |
| 12 | https://is.gd/0pt3M5 | https://is.gd/cLK1QC | toktokquiz | `nshop_quiz` (상품번호 입력) | `91436398316` | https://is.gd/Eq43NI<br>https://dori297.github.io/mock_missions/toktokquiz/12/?state=closed |
| 13 | https://is.gd/o19Ovm | - | jsolcompany | `nplace_quiz2` (자전거 길찾기 km) | `308` | https://dori297.github.io/mock_missions/jsolcompany/13/?state=closed |
| 14 | https://is.gd/bTTqsC | - | jsolcompany | `nplace_quiz2` (명소 걸음 수) | `394` | https://dori297.github.io/mock_missions/jsolcompany/14/?state=closed |
| 15 | https://is.gd/ZvpdJO | - | rewardmost | `nshop_quiz_hashtag` (관련태그 2번째) | `어린이터치장갑` | https://dori297.github.io/mock_missions/rewardmost/15/?state=closed |
| 16 | https://is.gd/1JEaEh | - | rewardmost | `nplace_quiz` (도보 걸음 수) | `1274` | https://dori297.github.io/mock_missions/rewardmost/16/?state=closed |
| 17 | https://is.gd/6vpg8g | - | rewardlab | `nshop_quiz_hashtag` (관련태그 1번째) | `무선청소기거치대` | https://dori297.github.io/mock_missions/rewardlab/17/?state=closed |
| 18 | https://is.gd/fG3hsZ | - | rewardmost | `nplace_quiz_bike_route_test` (자전거 길찾기 km) | `2.6` | https://dori297.github.io/mock_missions/rewardmost/18/?state=closed |
| 19 | https://is.gd/OuNSfL | - | crescendo | `fr5` (자전거 길찾기 거리) | `1.2` | https://dori297.github.io/mock_missions/crescendo/19/?state=closed |
| 20 | https://is.gd/Cl2HPi | - | rewardlab | `nplace_quiz_attractions` (주변 명소 이름) | `상도근린공원` | https://dori297.github.io/mock_missions/rewardlab/20/?state=closed |
| 21 | https://is.gd/N25Ktl | - | rewardmost | `nplace_quiz_attractions` (주변 명소 이름) | `강일근린공원` | https://dori297.github.io/mock_missions/rewardmost/21/?state=closed |
| 22 | https://is.gd/xieWdx | https://is.gd/Q6sty8 | quizclick | `NAVER_PLACE_WALK_DISTANCE` (도보 거리) | `1.3` | https://is.gd/Sdeha3<br>https://dori297.github.io/mock_missions/quizclick/22/?state=closed |
| 23 | https://is.gd/unwflM | - | rewardmost | `nplace_keep_share` (저장/공유 미션) | `K7Q2` | https://dori297.github.io/mock_missions/rewardmost/23/?state=closed |
| 24 | https://is.gd/xLqHmh | https://is.gd/VMnOev | keywordquiz | `nshop_quiz_hashtag` (쇼핑 관련태그) | `접이식등산스틱` | https://is.gd/hAoK7p<br>https://dori297.github.io/mock_missions/keywordquiz/24/?state=closed |
| 25 | https://is.gd/gUTnRE | - | jsolcompany | `nplace_quiz2` (주변 명소 이름) | `중계근린공원` | https://dori297.github.io/mock_missions/jsolcompany/25/?state=closed |
| 26 | https://is.gd/riWyaG | - | toktokquiz | `nshop_quiz_hashtag` (쇼핑 관련태그) | `실리콘에어프라이어용기` | https://dori297.github.io/mock_missions/toktokquiz/26/?state=closed |
| 27 | https://is.gd/MvhWUg | - | rewardmost | `nplace_quiz_postcode` (우편번호 5자리) | `13561` | https://dori297.github.io/mock_missions/rewardmost/27/?state=closed |
| 28 | https://is.gd/7t3erb | - | quizclick | `nshop_quiz` (쇼핑 상품번호) | `5371902846` | https://dori297.github.io/mock_missions/quizclick/28/?state=closed |
| 29 | https://is.gd/6NTutu | - | rewardlab | `nplace_quiz_walk_route` (도보 걸음 수) | `864` | https://dori297.github.io/mock_missions/rewardlab/29/?state=closed |
| 30 | https://is.gd/ZddqJb | - | keywordquiz | `NAVER_PLACE_NEARBY_PARKING` (주변 주차장) | `한국경제신문주차장` | https://dori297.github.io/mock_missions/keywordquiz/30/?state=closed |

> 정답은 각 페이지의 `#mock-mission-data`에 있는 `answer` 값과 같습니다. 제출 시 `accept` 목록도 함께 허용됩니다 (5·6번은 `filterType=업체` URL, 8번은 `19,000`, 10번은 `8616`/`8.6`/`8.6km`, 15·17·24·26번은 `#해시태그`, 16번은 `1,274`, 18·19·22번은 `2.6km`/`1.2km`/`1.3km`).

## 원본 페이지 목록

| # | 원본 페이지 |
|---|---|
| 1 | https://dori297.github.io/mock_missions/jsolcompany/1/ |
| 2 | https://dori297.github.io/mock_missions/rewardmost/2/ |
| 3 | https://dori297.github.io/mock_missions/rewardspace/3/ |
| 4 | https://dori297.github.io/mock_missions/crescendo/4/ |
| 5 | https://dori297.github.io/mock_missions/crescendo/5/ |
| 6 | https://dori297.github.io/mock_missions/crescendo/6/ |
| 7 | https://dori297.github.io/mock_missions/cashplanbv/7/ |
| 8 | https://dori297.github.io/mock_missions/cashplanbv/8/ |
| 9 | https://dori297.github.io/mock_missions/luckio/9/ |
| 10 | https://dori297.github.io/mock_missions/rewardspace/10/ |
| 11 | https://dori297.github.io/mock_missions/rewardlab/11/ |
| 12 | https://dori297.github.io/mock_missions/toktokquiz/12/ |
| 13 | https://dori297.github.io/mock_missions/jsolcompany/13/ |
| 14 | https://dori297.github.io/mock_missions/jsolcompany/14/ |
| 15 | https://dori297.github.io/mock_missions/rewardmost/15/ |
| 16 | https://dori297.github.io/mock_missions/rewardmost/16/ |
| 17 | https://dori297.github.io/mock_missions/rewardlab/17/ |
| 18 | https://dori297.github.io/mock_missions/rewardmost/18/ |
| 19 | https://dori297.github.io/mock_missions/crescendo/19/ |
| 20 | https://dori297.github.io/mock_missions/rewardlab/20/ |
| 21 | https://dori297.github.io/mock_missions/rewardmost/21/ |
| 22 | https://dori297.github.io/mock_missions/quizclick/22/ |
| 23 | https://dori297.github.io/mock_missions/rewardmost/23/ |
| 24 | https://dori297.github.io/mock_missions/keywordquiz/24/ |
| 25 | https://dori297.github.io/mock_missions/jsolcompany/25/ |
| 26 | https://dori297.github.io/mock_missions/toktokquiz/26/ |
| 27 | https://dori297.github.io/mock_missions/rewardmost/27/ |
| 28 | https://dori297.github.io/mock_missions/quizclick/28/ |
| 29 | https://dori297.github.io/mock_missions/rewardlab/29/ |
| 30 | https://dori297.github.io/mock_missions/keywordquiz/30/ |

## 주의사항

- 테스트·디버깅 전용이며 실제 네이버 적립/리워드와 무관합니다.
- 단축링크는 이미 생성·검증된 `is.gd` 주소입니다. 재발급하지 말고 위 값을 그대로 사용하세요.

## ?real_intent=1 테스트용 단축주소 (플랫폼별 대표 10건)

2026-12-27에 `?real_intent=1`을 붙여 발급한 호환용 단축주소 10건입니다. **2027-01-02 정비로 30건 전부 기본 `intent://`가 붙어 지금은 위 기본 단축주소와 동일하게 동작합니다**(기존 매핑은 그대로 유지). 목록은 [`short_links_real_intent.txt`](./short_links_real_intent.txt)에도 있습니다.

| 번호 | 플랫폼 | 단축주소 | 테스트 정답 |
|---|---|---|---|
| 1 | jsolcompany | https://is.gd/uVtymG | `954` |
| 2 | rewardmost | https://is.gd/CJHsdP | `110` |
| 3 | rewardspace | https://is.gd/fOWaU8 | `783` |
| 4 | crescendo | https://is.gd/v5Qq0E | `104` |
| 7 | cashplanbv | https://is.gd/CFcW4a | `1898` |
| 9 | luckio | https://is.gd/XYqNz2 | `소형히터` |
| 11 | rewardlab | https://is.gd/I93ynH | `12662` |
| 12 | toktokquiz | https://is.gd/cLK1QC | `91436398316` |
| 22 | quizclick | https://is.gd/Q6sty8 | `1.3` |
| 24 | keywordquiz | https://is.gd/VMnOev | `접이식등산스틱` |

### 복붙용 단축주소 (real_intent 10건)

```
https://is.gd/uVtymG
https://is.gd/CJHsdP
https://is.gd/fOWaU8
https://is.gd/v5Qq0E
https://is.gd/CFcW4a
https://is.gd/XYqNz2
https://is.gd/I93ynH
https://is.gd/cLK1QC
https://is.gd/Q6sty8
https://is.gd/VMnOev
```

## 제출 후·마감·오류 상태 재현 (`?state=`)

각 미션 주소 뒤에 `?state=` 파라미터를 붙여 플랫폼별 제출 후/마감/한도/오답 화면을 재현합니다. `?no_intent=1`·`?real_intent=1`과 함께 쓸 수 있습니다(예: `?no_intent=1&state=closed`).

| 파라미터 | 동작 |
|---|---|
| (없음) | 정상 미션. 제출 성공 시 `localStorage`에 `mock_done_{platform}_{id}` 기록 → 같은 페이지 재진입/새로고침 시 "이미 참여" 화면 |
| `?state=closed` | 진입 즉시 선착순 마감 / 종료된 미션 화면 |
| `?state=closed_after_copy` | 진입은 정상 → `키워드 복사하기` 클릭 순간 잠깐 `복사완료` → 라벨 `키워드 복사하기` 원복 + **"방금 마감된 미션입니다. 다른 미션에 참여해 주세요."** 배너, 입력란은 잠금 유지 (rewardspace 3·10 전 건) |
| `?state=quota` | 미션 진행 후 제출 시 "참여 인원 초과" / 한도 응답 |
| `?state=already` | 진입 즉시 "이미 참여한 미션입니다" / 409 화면 |
| `?state=wrong` | 어떤 값을 넣어도 오답 피드백 (재입력 가능) |
| `?reset=1` | 완료 기록 삭제 후 정상 상태 시작 (각 상태 화면 하단 `상태 초기화` 버튼과 동일) |

### 플랫폼별 완료/마감 UI 요약 (실제 완료 스냅샷 기반)

| 플랫폼 | 성공(완료) | 오답 | 마감 / 한도 / 이미 참여 |
|---|---|---|---|
| jsolcompany (#1·13·14·25) | 인라인 전체 화면: 초록 체크 + `정답이에요!` / `리워드 적립은 앱에서 확인해 주세요. 적립까지 시간이 조금 걸릴 수 있어요.` / `뒤로 가기나 화면 위 닫기(X)로 앱에 돌아가 주세요.` | 모달 `정답이 아니에요` + 남은 기회 N/5 | closed: 인라인 `오늘은 더 참여할 수 없어요` / already: `이미 참여한 미션이에요` / quota: 모달 `참여 인원 초과` |
| rewardmost (#2·15·16·18·21·23·27) | 다크 전체 화면: 트로피 + `미션 완료!` / `축하합니다!` + `창 닫기` | 모달 `아쉽네요!` / `정답이 일치하지 않습니다.` + `다시 도전하기` | closed: 모달 `오늘의 미션이 마감되었습니다` / quota: 모달 `참여 제한`·`일일 한도 초과` / already: `이미 참여한 미션입니다` |
| rewardspace (#3·10) | 카드형: `참여 완료` / `미션 참여가 완료되었습니다.` / `정답 확인과 리워드 적립 요청이 정상적으로 처리되었습니다.` + `창 닫기` | 인라인 오류 `오답입니다. 다시 확인해 주세요.` | closed: `방금 마감된 미션입니다. 다른 미션에 참여해 주세요.` (+ `closed_after_copy`: 복사 클릭 후 배너·버튼 원복·입력란 잠금) / quota: `적립 요청 종료`·`오늘 기기 리워드 한도를 모두 사용했습니다.` / already: `이미 참여한 미션입니다.` |
| crescendo (#4·5·6·19) | 1차 모달 `정답 입니다!` / `리워드가 적립되었습니다.` + `닫기` → 닫으면 인라인 `미션 완료! 정답을 맞추셨습니다.` | 모달 `오답` / `다시 한 번 시도해보세요.` + `닫기` | closed·already: `이미 참여하셨거나 남은 미션이 없습니다.` / quota: 모달 `참여 인원 초과` / `인원이 초과되었습니다!` (빨간 버튼) |
| cashplanbv (#7·8) | 전체 화면: `미션을 성공했습니다!` / `앱으로 돌아가 다른 미션을 참여해보세요.` | 모달 `오답입니다` / `다시 확인해 주세요.` | closed: 모달 `아쉽게도 이 미션은 마감됐어요` + 대체 미션 카드 3개·`이 미션으로 이동`·`다른 미션 보러 가기` / quota: 모달 `참여 인원 초과` / already: `이미 참여한 미션입니다` |
| luckio (#9) | 전체 화면: 체크 200px + `캠페인 참여 완료!` | 인라인 `정답이 아니에요. 다시 확인해주세요.` | closed: `캠페인이 종료되었어요.` / quota: 모달 `참여 인원 초과` / already: `이미 참여한 캠페인입니다.` |
| rewardlab (#11·17·20·29) | 그라데이션 모달: `정답입니다!` / `포인트가 곧 지급 돼요` + `확인` | 모달 `오답입니다!` / `다시 미션을 풀어주세요!` | closed: 모달 `미션이 마감되었어요` / quota: 모달 `참여 인원 초과` / already: 모달 `이미 참여한 미션이에요`·`다른 미션으로 안내해드릴게요` |
| toktokquiz (#12·26) | 전체 화면: `미션 성공!` / `포인트가 지급되었어요!` | 모달 `오답` / `다시 확인해 주세요.` | closed: `미션이 종료되었습니다` / quota: 모달 `참여 인원 초과` / already: `이미 참여한 미션입니다` |
| quizclick (#22·28) | 전체 화면: `정답입니다!` / `리워드가 지급되었어요.` | 모달 `틀렸어요!` + `다시 시도` | closed: `종료된 미션입니다` / quota: `오늘 참여 가능한 미션이 모두 소진되었습니다.` / already: `이미 참여한 미션입니다` |
| keywordquiz (#24·30) | 전체 화면: `미션 성공을 축하합니다!` | 인라인 `정답이 아닙니다` (2회 오답 시 `미션 새로받기` 버튼) | closed: `모든 미션을 완료했습니다!` + `홈으로 가기` / quota: 모달 `미션 실패`·`해당 미션은 금일 선착순 마감되었습니다.` / already: `이미 참여했습니다`·`다른 미션을 참여해보세요.` |

### rewardspace `closed_after_copy` 주소

| 번호 | 정상(성공) 주소 | `?state=closed_after_copy` 주소 |
|---|---|---|
| 3 | https://is.gd/v57o35 | https://is.gd/xXSueb<br>https://dori297.github.io/mock_missions/rewardspace/3/?state=closed_after_copy |
| 10 | https://is.gd/a5dB8H | https://dori297.github.io/mock_missions/rewardspace/10/?state=closed_after_copy |

## `?state=closed` 마감 단축주소 (대표 10건 + rewardspace `closed_after_copy` 1건)

2초 간격 순차 발급·301 검증 완료. 목록은 [`short_links_closed.txt`](./short_links_closed.txt)에도 있습니다. 나머지 30건 전체의 `?state=closed`/`?state=quota`/`?state=already` URL은 [`SHORT_LINKS.md`](./SHORT_LINKS.md)·[`closed_links.txt`](./closed_links.txt)에 정리했습니다.

| 번호 | 플랫폼 | 단축주소 | 원본 URL |
|---|---|---|---|
| 1 | jsolcompany | https://is.gd/4FPKtG | https://dori297.github.io/mock_missions/jsolcompany/1/?state=closed |
| 2 | rewardmost | https://is.gd/X5VV1H | https://dori297.github.io/mock_missions/rewardmost/2/?state=closed |
| 3 | rewardspace | https://is.gd/y6P52q | https://dori297.github.io/mock_missions/rewardspace/3/?state=closed |
| 4 | crescendo | https://is.gd/iFBxa3 | https://dori297.github.io/mock_missions/crescendo/4/?state=closed |
| 7 | cashplanbv | https://is.gd/DI7TWV | https://dori297.github.io/mock_missions/cashplanbv/7/?state=closed |
| 9 | luckio | https://is.gd/Dzn7Le | https://dori297.github.io/mock_missions/luckio/9/?state=closed |
| 11 | rewardlab | https://is.gd/ZUqb8b | https://dori297.github.io/mock_missions/rewardlab/11/?state=closed |
| 12 | toktokquiz | https://is.gd/Eq43NI | https://dori297.github.io/mock_missions/toktokquiz/12/?state=closed |
| 22 | quizclick | https://is.gd/Sdeha3 | https://dori297.github.io/mock_missions/quizclick/22/?state=closed |
| 24 | keywordquiz | https://is.gd/hAoK7p | https://dori297.github.io/mock_missions/keywordquiz/24/?state=closed |
| 3 (closed_after_copy) | rewardspace | https://is.gd/xXSueb | https://dori297.github.io/mock_missions/rewardspace/3/?state=closed_after_copy |

### 복붙용 마감 단축주소 (10건 + closed_after_copy 1건)

```
https://is.gd/4FPKtG
https://is.gd/X5VV1H
https://is.gd/y6P52q
https://is.gd/iFBxa3
https://is.gd/DI7TWV
https://is.gd/Dzn7Le
https://is.gd/ZUqb8b
https://is.gd/Eq43NI
https://is.gd/Sdeha3
https://is.gd/hAoK7p
https://is.gd/xXSueb
```

## 자동화 머신 설계 가이드 (JS/PY 코드 vs 3B 로컬 모델 역할 분담 & 현행 반영 현황)

이 저장소의 모의 미션 30건과 `?state=closed` / `?state=closed_after_copy` / `?state=quota` / `?state=already` / `?state=wrong` / `?reset=1` 토글은 아래 자동화 머신(모바일 미션 자동화)의 **E2E 회귀 테스트 세트**로 쓸 수 있습니다.

- 아래 "현행 코드 상태"는 이 워크스페이스의 `scripts/mission_extract.py`·`scripts/prefilter.py` 기준으로, **실제 실행 코드에 들어 있는 것**과 **`build_tips()` 지침 문구로만 있는 것**, **아직 머신 측 구현이 필요한 것**을 구분해 적었습니다.
- 3B 로컬 모델에는 "의도 분류"만 맡기고, 인코딩·포맷·재시도 금지 같은 결정론적 규칙은 JS/PY 코드로 강제하는 전제입니다.

### 역할 분담 요약

| # | 항목 | 예시 문구 / 상황 | 담당 | 현행 코드 상태 |
|---|---|---|---|---|
| 1 | 제출 직후 일시 오류 (재시도 금지 → 새로고침 검증) | `"연결이 불안정해요. 다시 눌러 주세요."`, 제출 버튼이 `"제출 중..."`에 고정 | JS/PY 상태 머신 (`재제출 금지 → 1회 새로고침 → "이미 참여" 확인`) | `mission_extract.py` `build_tips()`에 `"제출 버튼이 '제출 중...'에 고정돼도 새로고침해 '이미 참여' 면 서버 기록 → 재제출 금지"` 문구 수록, `CLOSED_ASSET_MARKERS`에 `alreadyReward.png`·`already_done` 감지 로직 존재. **전용 브라우저 재시도 차단 상태 머신(문구 정규식 → 자동 새로고침 1회 → 이미 참여 판정)은 아직 실행 코드에 없고 모바일 자동화 머신 JS/PY 측에 구현 필요** |
| 2 | 첫 로드 일시 실패 → 1회 새로고침 복구 | `"미션 정보를 불러오지 못했습니다"` | JS/PY — 단 `crescendo`는 참여 후 새로고침 시 참여 토큰 삭제 위험이 있어 **참여 전 초기 로드 1회 한정** | `mission_extract.py` `build_tips()`에 `crescendo` `"미션 탭 재진입·새로고침·닫기 금지(참여 토큰 삭제)"` 주의사항 수록. **초기 로드 재시도 래퍼/문구 감지 코드는 아직 없음(머신 측 구현)** |
| 3 | 클립보드·광고 decoy 탭 함정 | 복사 시 `"코인"`·`"쇼핑몰"` 등 엉뚱한 키워드가 섞임, 광고·구글 검색 새 탭이 활성 탭을 빼앗음 | JS (`navigator.clipboard.writeText` 후킹으로 `window.__kw` 저장, 허용 도메인 외 decoy 탭 즉시 닫고 원 탭 복귀) | `mission_extract.py` `build_tips()`에 decoy/광고 탭 닫고 원래 탭 복귀 수칙·`toktokquiz` 클립보드 미갱신 주의(검색창 직접 입력) 수록, `mock_missions/assets/mock-gates.js`가 모의 decoy 새 탭(`decoy.html`)을 그대로 재현. **`window.__kw` 클립보드 후킹 스니펫은 이 저장소·`scripts`에 아직 없음(머신 JS 측 구현 필요)** |
| 4 | 선행 단계 미완료 경고 / 입력란 활성화 게이트 | `"미션을 먼저 시작해주세요"`, `crescendo`의 `검색어 복사하기 → 모달의 '네이버' 버튼 클릭` 후 `data-testid=answer-area` 생성 | JS/PY (문구 정규식 감지 후 복사/시작 게이트 재클릭) | `mission_extract.py` `build_tips()`에 `crescendo` `"검색어 복사하기 → 모달의 '네이버' 버튼 클릭해야 정답 입력 영역(answer-area) 열림"` 수록(`905dee5` 반영). `mock_missions`에 플랫폼별 입력란 잠금/해제 게이트(복사 → 미션 하러 가기 → 앱 유도 모달) 재현. **`"미션을 먼저 시작해주세요"` 문구를 잡는 정규식·게이트 재클릭 상태 머신은 팁 텍스트만 있고 실행 코드는 머신 측 구현 필요** |
| 5 | 스킵 판정 (마감·인원초과·캡처·블랙리스트·파라미터 누락·로그인) | `[자동화 참여 금지]`, 스크린샷/캡처형, `9brEAy`·`CdwNuN` 블랙리스트, `crescendo` 파라미터 누락, 마감/409/인원 초과 | JS/PY 키워드·사전 필터 (`expired`/`closed`/`quota`/`screenshot_mission`/`login_required`) | **실행 코드 반영 완료** — `prefilter.py`의 0-HTTP `BLACKLIST_SHORT_IDS`(`9brEAy`→`crescendo_missing_params`, `CdwNuN`→`mocation_invalid_loading_url`), 캡처형 `screenshot_mission(...)` 감지, `possible_false_expired` 안전 PASS; `mission_extract.py`의 closed/expired/409 판정(`CLOSED_HINTS`, `CLOSED_ASSET_MARKERS`, `"참여 인원 초과"`·`"일일 한도 초과"` 힌트). `[자동화 참여 금지]` 숨김 문구·로그인 필요 미션 스킵은 현재 `prefilter.py`/`mission_extract.py`에 전용 분기가 없고 워커 운영 규칙으로 처리 |
| 6 | 정답 포맷 강제 보정 | `crescendo` `fbs`/`sv` URL의 `filterType=%EC%97%85%EC%B2%B4` 필수 포함(`6ad6a1d`, 누락 시 오답), `1km` 미만 m 정수 / 이상 km 소수 1자리, 좌표 vs `PLACE_POI`(`answer_preferred`) | PY/JS 결정론적 포매터 (3B 모델에 맡기지 않음) | **실행 코드 반영 완료** — `mission_extract.py` `walk`/`bike` `name+placeid` POI 계산(`answer_preferred`, `--no-poi-calc`로 끔)과 `filterType=%EC%97%85%EC%B2%B4&filter=transportation` URL 생성(490행·2978행), `build_tips()`에 `filterType` 누락 시 오답·km 소수 한 자리 규칙 수록 |
| 7 | 3B 로컬 모델이 맡을 영역 | 신규·변형 팝업 문구, 자연어 질문, 규칙 밖 화면의 다음 행동 | 3B 로컬 모델 | 아래 항목만 맡기고, 결정론적 규칙은 JS/PY에 둠 |

### 항목별 상세 설명

#### 1) 제출 직후 일시 오류 (재시도 금지 → 새로고침 검증)

- 제출 클릭 뒤 `"연결이 불안정해요. 다시 눌러 주세요."` 같은 일시 오류가 뜨거나 제출 버튼이 `"제출 중..."` 상태로 고정될 수 있습니다. 이때 **다시 제출하면 중복·이상 제출로 잡힐 수 있으므로 재제출 금지**.
- 절차: 재제출하지 않음 → 페이지 **1회 새로고침** → `"이미 참여한 미션입니다"` / `already_done` / `alreadyReward.png` 등 "이미 참여" 신호가 보이면 **서버에 제출이 기록된 것**으로 보고 성공(또는 완료) 처리합니다.
- 현행: `mission_extract.py` `build_tips()`에 관련 수칙 문구와 `CLOSED_ASSET_MARKERS`(`alreadyReward.png`, `already_done`)가 있으나, 이는 **tips 텍스트·마감 신호 감지까지**입니다. 브라우저에서 문구를 감지해 새로고침 1회를 자동 수행하고 "이미 참여"를 확인하는 **상태 머신은 모바일 자동화 머신의 JS/PY 코드로 구현**해야 합니다.
- 모의 페이지 대응: `?state=quota`(제출 후 차단 응답)와 정상 성공 후 재진입 `?state=already` 화면으로 회귀 테스트할 수 있습니다.

#### 2) 첫 로드 일시 실패 → 1회 새로고침 복구

- `"미션 정보를 불러오지 못했습니다"` 같은 첫 로드 실패는 새로고침 1회로 복구되는 일시 오류입니다.
- **예외: `crescendo`는 참여(participate) 이후 새로고침/재진입/닫기 시 참여 토큰이 삭제**되어 `"이미 참여하셨거나 남은 미션이 없습니다."`가 되므로, 새로고침 재시도는 **참여 전 초기 로드에만 1회 한정**합니다.
- 현행: `mission_extract.py` `build_tips()`에 `crescendo`의 "미션 탭 재진입·새로고침·닫기 금지(참여 토큰 삭제)" 주의사항이 있습니다. 첫 로드 실패 문구 감지·재시도 래퍼는 **아직 실행 코드에 없고 머신 측 구현**입니다.
- 모의 페이지 대응: `crescendo` 4·5·6·19에 `?state=already` / `?state=closed` / `?state=quota`가 있어 참여 거부·마감 화면을 재현합니다.

#### 3) 클립보드·광고 decoy 탭 함정

- `키워드 복사하기`/`검색어 복사하기`를 눌러도 클립보드에 미션 키워드가 아니라 `"코인"`, `"쇼핑몰"` 같은 엉뚱한 값이 들어오거나 갱신되지 않는 경우가 있습니다(특히 `toktokquiz`). 이때 클립보드에만 의존하지 말고 **랜딩에 표시된 키워드를 직접 읽거나 검색창에 직접 입력**합니다.
- `미션 하러 가기`/`검색하러 가기`가 광고·구글 검색·`m.search.naver.com` 등 **decoy 새 탭**을 열어 활성 탭을 빼앗습니다. 허용 도메인(리워드 플랫폼/네이버 지도 검증용)이 아닌 decoy 탭은 즉시 닫고 원래 미션 탭으로 복귀합니다.
- 권장 구현(머신 JS): `navigator.clipboard.writeText`를 후킹해 복사된 값을 `window.__kw`에 저장 → 오염된 클립보드와 무관하게 미션 키워드를 확보. 이 후킹 스니펫은 아직 이 저장소/`scripts`에 없습니다.
- 현행: `mission_extract.py` `build_tips()`에 decoy 탭 닫기·원 탭 복귀·`toktokquiz` 클립보드 미갱신 주의 문구 수록. `mock_missions/assets/mock-gates.js`는 decoy 새 탭(`decoy.html?q=...`)을 실제처럼 열어 다시현합니다(허용 도메인 외 탭 닫기 테스트용).

#### 4) 선행 단계 미완료 경고 / 입력란 활성화 게이트

- 선행 단계를 건너뛰고 제출하면 `"미션을 먼저 시작해주세요"` 같은 경고가 뜨고 입력란이 열리지 않습니다. 문구를 정규식으로 감지해 **복사하기/시작 게이트를 다시 클릭**합니다.
- `crescendo`는 `검색어 복사하기` → 모달의 **`네이버` 버튼 클릭**까지 해야 `data-testid=answer-area`(정답 입력 영역)가 생성됩니다.
- 현행: `mission_extract.py` `build_tips()`에 `crescendo` `네이버` 버튼 → `answer-area` 수칙 수록(`905dee5`). 플랫폼별 잠금/해제 게이트(복사 전 입력란 disabled → `미션 하러 가기` + 앱 유도 모달 → 활성화)는 `mock_missions` 30건 페이지와 `assets/mock-gates.js`에 재현되어 있습니다. 문구 감지→게이트 재클릭 상태 머신은 **머신 측 구현**입니다.

#### 5) 스킵 판정 (마감·인원초과·캡처·블랙리스트·파라미터 누락·로그인)

- 계산 전에 **0-HTTP 사전 필터**로 걸러냅니다: 단축링크 블랙리스트(`9brEAy`, `CdwNuN`), `crescendo` 파라미터 누락 링크, `campaign_loading_v2.html`만 남은 무효 링크, 캡처/스크린샷 제출형(이미지 등록·캡처화면 업로드), `[자동화 참여 금지]` 숨김 문구가 있는 건, 로그인 필요 미션.
- 랜딩·제출 응답에서 마감(`선착순 마감`, `미션 종료`, `참여 인원 초과`, 409, `overDailyCap.png`/`noRC.png`), 한도(`일일 한도 초과`, `적립 요청 종료`), 중복(`이미 참여`) 신호가 오면 재시도 없이 `expired`/`closed`/`quota`로 종료합니다.
- 현행: **실행 코드 반영 완료** — `prefilter.py`의 `BLACKLIST_SHORT_IDS`(0-HTTP SKIP), `screenshot_mission(...)` 감지, `possible_false_expired` 안전 PASS(약한 마감 신호만 있으면 브라우저 1회 확인으로 넘김); `mission_extract.py`의 `CLOSED_HINTS`·`CLOSED_ASSET_MARKERS`·참여 인원 초과/일일 한도 힌트·409 처리. `[자동화 참여 금지]`·로그인 필요 스킵은 현재 이 두 파일에 전용 분기가 없고 워커 운영 규칙으로 처리됩니다.
- 모의 페이지 대응: `?state=closed`, `?state=closed_after_copy`(특히 `rewardspace` — 복사 클릭 순간 `복사완료` 후 라벨 원복 + `"방금 마감된 미션입니다. 다른 미션에 참여해 주세요."` 배너, 입력란 잠금), `?state=quota`, `?state=already`가 각각의 스킵 판정 회귀 케이스입니다.

#### 6) 정답 포맷 강제 보정

- 제출 직전에 결정론적 코드로 값을 보정합니다(3B 모델에게 맡기지 않음):
  - `crescendo` `fbs`/`sv` 계열 정답 URL은 `https://m.place.naver.com/place/{place_id}/location?filterType=%EC%97%85%EC%B2%B4&filter=transportation` 형식이어야 하며, `filterType=%EC%97%85%EC%B2%B4`가 빠지면 오답입니다(`6ad6a1d`).
  - 거리/걸음 수: `1km` 미만은 m 정수, `1km` 이상은 km 소수 한 자리(`1213m → 1.2`), 걸음 수 문구면 steps.
  - 채점값은 좌표 API reco보다 지도 웹 `PLACE_POI` 양끝 선택 '추천' 표시값(`answer_preferred`)이 우선.
- 현행: **실행 코드 반영 완료** — `mission_extract.py`의 `answer_preferred`(POI `name+placeid` 계산)와 `filterType=...` URL 생성(490행·2978행), `build_tips()`의 `filterType` 누락 오답·km 소수 한 자리 규칙.

#### 7) 3B 로컬 모델이 맡을 영역

- 정규식/규칙에 없는 **신규·변형 팝업 문구의 의도 분류**: (정상 진행 / 마감 / 오답 / 캡처형 / 로그인 필요) → JSON 한 줄 출력.
- **자연어 질문 파싱**: `"두 번째 명소"`, `"관련 태그 3번째"` → `type`, `order` 추출.
- **예외 fallback**: 기존 규칙이 못 잡은 화면에서 다음 행동 1개 선택.
- 원칙: `filterType` 인코딩, 소수점 규칙, "재제출 금지" 같은 **부정 지시·결정론적 포맷은 3B 프롬프트가 아니라 JS/PY 코드로 강제**하고, 이 저장소의 모의 페이지(30건 + `?state=` 토글)는 머신의 **E2E 회귀 테스트 세트**로 활용합니다.
