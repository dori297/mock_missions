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
| [`short_links_real_intent.txt`](./short_links_real_intent.txt) | `?real_intent=1` 테스트용 단축주소 10개 (한 줄에 하나씩, 복붙용) |
| `<사이트>/<번호>/index.html` | 개별 모의 미션 페이지. 페이지 안 `#mock-mission-data` JSON에 `answer`·`accept` 값이 들어 있습니다. |

## 모바일 게이트 재현 구조

실전 모바일 자동화 흐름과 최대한 비슷하게 30개 페이지에 공통 게이트(안내 모달 → 복사하기 → 새 탭 모의 검색 결과 + 앱 실행 유도 → 입력란 활성화 → 정답 제출)를 적용했습니다.

| 플랫폼 | 게이트 흐름 |
|---|---|
| jsolcompany (#01·13·14·25) | 1단계 안내 모달(`건너뛰고 시작`/×) → `검색어 복사하기` 클릭 시 입력란 활성화 → `미션 하러 가기`(보조) 클릭 시 새 탭 + 앱 실행 유도 배너 |
| rewardmost (#02·15·16·18·21·23·27) | 안내 모달(`건너뛰기`/×) → `검색어 복사하기` → `미션 하러 가기` 버튼 활성화 → 클릭 시 새 탭 + 앱 실행 유도 모달(`네이버 앱으로 이동`/`취소`/`웹에서 계속`) + 입력란 활성화 |
| rewardspace (#03·10) · rewardlab (#11·17·20·29) · toktokquiz (#12·26) · cashplanbv (#07·08) · luckio (#09) | 안내 모달(`건너뛰기`) → `키워드 복사하기` → `미션 하러 가기` → 새 탭 + 앱 실행 유도 모달 → 입력란 활성화 |
| quizclick (#22·28) · keywordquiz (#24·30) | 안내 모달 → `키워드 복사하기` → `검색하러 가기` 선클릭 필수 → 새 탭 + 앱 실행 유도 모달 → 입력란 활성화 |
| crescendo (#04·05·06·19) | 3단계 튜토리얼(`다음 →`/`건너뛰기`/×) → `키워드 복사하기` → `미션 시작하기` → 새 탭 + 앱 실행 유도 모달(`네이버 앱에서 열기`/`취소`/`웹에서 계속하기`) → 입력란 활성화 |

- 기본값은 외부 요청·실제 앱 실행 없이 모의 토스트/모달만 동작합니다.
- 각 미션 페이지 주소 뒤에 `?real_intent=1`을 붙인 경우에만 앱 실행 유도 버튼에 실제 `intent://` 링크가 연결됩니다.
- `decoy.html?q=<검색어>&platform=<사이트>&mission=<번호>` : 새 탭에 열리는 모의 검색 결과 페이지. 상단 "네이버 앱에서 보기 / 웹에서 계속" 배너, "원래 미션 탭으로 돌아가세요" 안내와 `window.close()` 시도 버튼이 있습니다.
- 모바일 폭(≤600px)에서는 제출 버튼이 하단 고정 바가 되고 터치 영역은 44px 이상입니다. `navigator.clipboard` 실패는 조용히 통과하며, history/bfcache 복귀 시에도 게이트 상태가 유지됩니다.

## 가상미션 목록 (30건)

| 단축링크 | intent1단축주소 | 사이트 | 유형 | 정답 |
|---|---|---|---|---|
| https://is.gd/4UDPKm | https://is.gd/uVtymG | jsolcompany | `nplace_quiz2` (명소 걸음 수) | `954` |
| https://is.gd/P7QJjb | https://is.gd/CJHsdP | rewardmost | `nplace_quiz_bus_stop` (정류장 거리) | `110` |
| https://is.gd/v57o35 | https://is.gd/fOWaU8 | rewardspace | `NEW_ALLDAY_LANDMARK` (세 번째 명소 도보) | `783` |
| https://is.gd/WXzBlj | https://is.gd/v5Qq0E | crescendo | `findRoad` (길찾기) | `104` |
| https://is.gd/fHhCUm | - | crescendo | `findBusStop` (버스정류장 URL) | `https://m.place.naver.com/place/1852160056/location?filterType=%EC%97%85%EC%B2%B4&filter=transportation` |
| https://is.gd/409mQR | - | crescendo | `sv4` (저장+주변정류장 URL) | `https://m.place.naver.com/place/1254425064/location?filterType=%EC%97%85%EC%B2%B4&filter=transportation` |
| https://is.gd/C1vAUJ | https://is.gd/CFcW4a | cashplanbv | `NAVER_PLACE_ATTRACTION_DISTANCE_QUIZ` (명소 걸음 수) | `1898` |
| https://is.gd/swK8mz | - | cashplanbv | `NAVER_PLACE_MENU_PRICE_QUIZ` (메뉴가격) | `19000` |
| https://is.gd/fT22m7 | https://is.gd/XYqNz2 | luckio | `find_n_shopping_tags` (쇼핑 태그) | `소형히터` |
| https://is.gd/a5dB8H | - | rewardspace | `NEW_ALLDAY_LANDMARK` (두 번째 명소 도보) | `53655` |
| https://is.gd/z79yic | https://is.gd/I93ynH | rewardlab | `nshop_quiz` (상품번호 앞 5자리) | `12662` |
| https://is.gd/0pt3M5 | https://is.gd/cLK1QC | toktokquiz | `nshop_quiz` (상품번호 입력) | `91436398316` |
| https://is.gd/o19Ovm | - | jsolcompany | `nplace_quiz2` (자전거 길찾기 km) | `308` |
| https://is.gd/bTTqsC | - | jsolcompany | `nplace_quiz2` (명소 걸음 수) | `394` |
| https://is.gd/ZvpdJO | - | rewardmost | `nshop_quiz_hashtag` (관련태그 2번째) | `어린이터치장갑` |
| https://is.gd/1JEaEh | - | rewardmost | `nplace_quiz` (도보 걸음 수) | `1274` |
| https://is.gd/6vpg8g | - | rewardlab | `nshop_quiz_hashtag` (관련태그 1번째) | `무선청소기거치대` |
| https://is.gd/fG3hsZ | - | rewardmost | `nplace_quiz_bike_route_test` (자전거 길찾기 km) | `2.6` |
| https://is.gd/OuNSfL | - | crescendo | `fr5` (자전거 길찾기 거리) | `1.2` |
| https://is.gd/Cl2HPi | - | rewardlab | `nplace_quiz_attractions` (주변 명소 이름) | `상도근린공원` |
| https://is.gd/N25Ktl | - | rewardmost | `nplace_quiz_attractions` (주변 명소 이름) | `강일근린공원` |
| https://is.gd/xieWdx | https://is.gd/Q6sty8 | quizclick | `NAVER_PLACE_WALK_DISTANCE` (도보 거리) | `1.3` |
| https://is.gd/unwflM | - | rewardmost | `nplace_keep_share` (저장/공유 미션) | `K7Q2` |
| https://is.gd/xLqHmh | https://is.gd/VMnOev | keywordquiz | `nshop_quiz_hashtag` (쇼핑 관련태그) | `접이식등산스틱` |
| https://is.gd/gUTnRE | - | jsolcompany | `nplace_quiz2` (주변 명소 이름) | `중계근린공원` |
| https://is.gd/riWyaG | - | toktokquiz | `nshop_quiz_hashtag` (쇼핑 관련태그) | `실리콘에어프라이어용기` |
| https://is.gd/MvhWUg | - | rewardmost | `nplace_quiz_postcode` (우편번호 5자리) | `13561` |
| https://is.gd/7t3erb | - | quizclick | `nshop_quiz` (쇼핑 상품번호) | `5371902846` |
| https://is.gd/6NTutu | - | rewardlab | `nplace_quiz_walk_route` (도보 걸음 수) | `864` |
| https://is.gd/ZddqJb | - | keywordquiz | `NAVER_PLACE_NEARBY_PARKING` (주변 주차장) | `한국경제신문주차장` |

> 정답은 각 페이지의 `#mock-mission-data`에 있는 `answer` 값과 같습니다. 제출 시 `accept` 목록도 함께 허용됩니다 (5·6번은 `filterType=업체` URL, 8번은 `19,000`, 15·17·24·26번은 `#해시태그`, 16번은 `1,274`, 18·19·22번은 `2.6km`/`1.2km`/`1.3km`).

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

원본 URL 뒤에 `?real_intent=1`을 붙인 주소(앱 실행 유도 버튼에 실제 `intent://` 링크가 연결되는 모드)의 단축주소입니다. 기존 30건 단축주소와 별개이며, 목록은 [`short_links_real_intent.txt`](./short_links_real_intent.txt)에도 있습니다.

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
