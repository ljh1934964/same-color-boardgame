# 그 색이 그 색

색을 구별하기 어려운 아이와 할 보드게임을 고르는 부모를 위한 사이트입니다.
게임마다 어떤 색이 섞여 보이는지 보여 주고, 말에 붙일 표시를 A4로 인쇄해 줍니다.

**https://ljh1934964.github.io/same-color-boardgame/**

[시연 영상 57초](https://youtu.be/6a_0ePOGFbk) · [208편 그림을 담은 25초 영상](https://youtube.com/shorts/d4UiVtlHNrY)

![블로커스 말이 내 눈과 아이 눈에 보이는 모습](og/home.png)

## 무엇을 할 수 있나요

- **AI 추천 글 확인**: 첫 화면 맨 위 칸에 AI에게 받은 추천 글을 붙여 넣으면 게임을 찾아 색을 모르면 막히는 게임을 짚고, 붙일 표시까지 이어 줍니다. 글은 기기 밖으로 나가지 않습니다. 받은 글이 없으면 이번 주 GenRank에 실린 AI 답을 골라 봅니다.
- **아이 눈으로 한 판**: 아이 눈에 보이는 색만으로 조각 4개를 집어 봅니다. 끝나면 진짜 색을 보여 주고, 표시를 붙여 한 번 더 합니다. 몇 개를 맞혔는지 견준 뒤 그 표시를 인쇄하거나, 같이 놀 가족에게 이 한 판을 보냅니다. 첫 화면의 게임은 일요일마다 바뀝니다.
- **이번 주에 바뀐 추천**: 지난주보다 AI 추천 순서가 크게 바뀐 게임과 아이가 할 수 있는지를 첫 화면에 보여 줍니다. 새 측정 주가 나온 뒤 다시 오면 알려 줍니다.
- **게임 고르기**: AI가 자주 추천하는 보드게임 27개를 「색을 모르면 막히는 게임」, 「한 군데만 도와주면 되는 게임」, 「그대로 꺼내도 되는 게임」으로 나눴습니다. 묶음마다 AI가 많이 추천한 4개를 먼저 보여 주고 나머지는 눌러서 폅니다.
- **아이 눈으로 보기**: 말의 왼쪽 반은 내 눈, 오른쪽 반은 아이 눈으로 칠합니다. 사진은 가름막을 밀어 견줍니다.
- **표시 만들기**: 우리 집 게임을 고르면 섞여 보이는 색에 붙일 모양이나 글자를 실제 크기로 인쇄합니다.
- **선물 고르기**: 친척에게 보낼 선물 목록입니다. 우리 집에 있는 게임은 빼고 보냅니다. 게임 이름은 주소의 # 뒤에만 적혀 서버로 가지 않습니다.
- **내 사진으로 확인**: 우리 집 게임을 찍어 말을 누르면 색을 재서 견줍니다. 사진은 기기 밖으로 나가지 않습니다.
- **같이 놀 어른에게 보낼 글**: 게임별 안내문을 복사해 메신저로 보냅니다.

## 자료에서 찾은 것

첫 화면의 그림은 AI 답 192편을 조각 192개로 그린 것입니다. 「아이 눈으로」를 누르면 막히는 게임을 권한 74편이 나머지와 섞입니다.

GenRank가 2026-12-06부터 2026-12-27까지 네 번 측정한 보드게임 질문 8개의 AI 답 192편을 셌습니다. 영상은 앞선 네 번(2026-11-29부터 2026-12-20까지)의 208편으로 만들어 숫자가 다릅니다.
19편이 색을 익히거나 구별하는 힘을 기르기 좋다고 권했습니다.
74편이 색을 모르면 막히는 게임을 하나 이상 권했고, 색각이상이 있어도 할 수 있는지 짚은 답은 1편이었습니다.
막히는 게임은 루미큐브(33편), 블로커스(23편), 퍼스트 오차드(13편), 쿼클(13편) 순으로 많이 나왔습니다.
세는 규칙은 `fetch.mjs`의 `ACCESS`, `LEARN`, `need`에 있습니다.

## 실행

Node.js 20 이상이면 됩니다. 설치할 패키지는 없습니다.

```sh
node build.mjs                      # data/ 로 docs/ 를 만든다. API 키가 없어도 된다
npm test                            # 색 계산, 사진 확인, 추천 글 확인, 한 판, 자료 시험
npx --yes serve docs                # 또는 python -m http.server -d docs
```

새 측정 주를 받으려면 [GenRank API 키](https://www.genrank.com/api-key)가 필요합니다.

```sh
cp .env.example .env                # GENRANK_API_KEY= 뒤에 키를 적는다
npm run week                        # 새 측정 주를 확인하고, 바뀌었으면 받아서 다시 만든다
python tools/og.py && npm run build # 게임이나 질문이 바뀌었을 때만. 공유용 그림을 다시 찍는다(크롬 필요)
```

키는 `fetch.mjs`를 돌리는 컴퓨터에서만 씁니다. 배포되는 `docs/`는 정적 파일이라 키도 API 호출도 없습니다.
응답은 `cache/`에 저장해 다시 쓰고, 화면에 필요한 순위와 게임 연결만 `data/week.json`에 남깁니다.
받다가 오류가 나면 `data/week.json`을 덮어쓰지 않아 앞서 받은 자료가 그대로 보입니다. 측정한 지 3주가 지난 자료는 화면의 출처 옆에 오래됐다고 알립니다.
추천 글에서 게임을 못 찾으면 이름으로 찾기와 사진 확인으로 이어 주는 안내(`index.html`의 `data-empty` 칸)를 보여 줍니다. 아직 살펴보지 못한 게임일 때, 사진을 못 열었을 때도 화면에 알립니다.
게임 자료가 1.2초 넘게 걸리면 「불러오는 중」을, 15초 안에 못 받으면 실패 안내와 「다시 시도」 단추를 보여 줍니다. 단추를 누르면 하던 일을 이어서 합니다. 첫 화면은 `index.html`의 `data-slow`·`data-fail` 칸과 `src/home.js`의 `load`(느림, 실패), `check`(빈 결과), 선물 화면은 `src/gift.js`, 사진 화면은 `src/photo.js`에서 처리합니다.

## 쓰는 API 경로

| 경로 | 쓰는 곳 |
| --- | --- |
| `GET /api/v2/categories/products-baby-boardgames/rankings` | 게임을 늘어놓는 순서, 게임별 이번 주와 지난주 추천 순위, 추천 글에서 알아볼 게임 이름, 측정 주 확인 |
| `GET /api/v2/categories/products-baby-boardgames/questions` | 질문별 페이지 목록 |
| `GET /api/v2/questions/{slug}/results` | 질문마다 어느 AI가 어느 게임을 권했는지, 이번 주 AI 답 골라 보기, 네 주치 답 세기 |

출처: [GenRank.com](https://www.genrank.com/ko-kr/c/products-baby-boardgames). AI가 답에서 추천한 순서이며 품질이나 판매 순위가 아닙니다.

## 폴더

| 경로 | 내용 |
| --- | --- |
| `data/games.mjs` | 게임별 색, 다른 단서, 도와주는 방법, 출처. 사람이 직접 고치는 파일 |
| `data/week.json` | `fetch.mjs`가 남긴 이번 측정 주 자료 |
| `src/color.js`, `src/verdict.js` | 색각이상 변환(Machado 외, 2009), CIEDE2000, 판정 기준 |
| `src/gift.js` | 선물 고르기 화면 |
| `src/check.js`, `src/home.js` | 추천 글에서 게임 이름 찾기, 첫 화면 |
| `src/deal.js`, `src/play.js` | 아이 눈으로 한 판: 고른 눈에 가장 비슷한 두 색을 골라 섞기, 집기와 견주기 |
| `src/photo.js` | 사진 확인 |
| `src/shapes.js` | 말 그림과 표시 기호 |
| `build.mjs` | 정적 페이지 생성 |
| `docs/` | 배포되는 결과 |

게임을 더하려면 `data/games.mjs`에 한 항목을 적고 `npm run week`를 돌리세요. 틀린 내용은 이슈로 알려 주세요.

## 한계

- 의료 도구가 아닙니다. 기본 화면은 가장 심한 경우를 계산한 것이고 실제 아이가 보는 색과 다를 수 있습니다.
- 「섞여 보인다」는 기준(CIEDE2000 10과 20)은 공인된 값이 아니라 이 사이트가 정했습니다.
- 사진에서 잰 색이라고 적지 않은 게임은 색 이름에 맞춘 대표색을 씁니다.
- 추천 글에서 게임을 놓칠 수 있습니다. 2026-12-26에 GenRank의 AI 답 208편으로 시험했을 때 GenRank가 짚은 게임 654건 가운데 648건을 알아봤습니다. 이름 목록도 이 답들을 보고 다듬었으니 처음 보는 글에서는 더 놓칠 수 있습니다.
- 게임을 실물로 시험하지 않았습니다. 규칙과 구성품 설명을 보고 판단한 항목은 페이지에 그렇게 적었습니다.

## AI 사용

주제 조사, 기획, 코드, 문장을 Claude Code(Claude Opus 5.6)로 만들었습니다. 사람은 참가 등록과 계정, API 키 준비를 맡았습니다.
게임 정보는 각 페이지에 적은 자료에서, 색 변환 행렬은 저자 페이지에서 확인했습니다. 말 그림과 표시 기호는 코드로 직접 그렸고 이미지 생성 AI는 쓰지 않았습니다.

## 사진과 글꼴

코드는 MIT입니다. 사진은 아래 조건을 따르며, 아이 눈으로 바꾼 화면도 원본과 같은 조건입니다. 위키미디어 공용에서 960픽셀 크기로 받아 색 공간을 sRGB로 바꿨습니다.

| 파일 | 원본 | 만든 이 | 조건 |
| --- | --- | --- | --- |
| `blokus.jpg` | [Blokus in Kirkkonummi](https://commons.wikimedia.org/wiki/File:Blokus_in_Kirkkonummi.jpg) | JIP | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `ttr.jpg` | [Ticket to Ride Europe starting](https://commons.wikimedia.org/wiki/File:Ticket_to_Ride_Europe_starting.jpg) | JIP | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `hanabi.jpg` | [Hanabi card game materials](https://commons.wikimedia.org/wiki/File:Hanabi_card_game_materials.jpg) | Mannivu | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `halligalli.jpg` | [Halli Galli](https://commons.wikimedia.org/wiki/File:Halli_Galli.jpg) | joho345 | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| `rummikub.jpg` | [Rummikub Tiles](https://commons.wikimedia.org/wiki/File:Rummikub_Tiles.jpg) | ryan harvey | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) |

글꼴은 Black Han Sans와 IBM Plex Sans KR(SIL OFL)이며 구글 폰트에서 불러옵니다. 게임 이름은 각 회사의 상표이고 이 사이트는 그 회사들과 관계가 없습니다.
