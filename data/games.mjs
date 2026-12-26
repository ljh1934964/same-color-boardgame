// 게임별 색 사실. 사람이 읽고 고칠 수 있게 한 파일에 둔다.
// need: 색을 몰라도 되는가 — "no" 몰라도 된다 / "part" 한 부분만 색에 기댄다 / "yes" 색을 모르면 막힌다
// guess: true 면 규칙과 구성품을 보고 내린 판단, false 면 접근성 리뷰나 제조사 설명이 뒷받침하는 판단
// colors: 이름만 쓰면 대표색, "이름#rrggbb" 는 photo 사진에서 잰 색. n: 색 하나에 붙일 스티커 기본 개수
// lit: 사진이 어두워 흰 탁자 밝기에 맞춰 두 배(선형 기준) 밝힌 값이면 true
// shape: src/shapes.js 의 말 모양. 색마다 모양이 다르면 colors 와 같은 순서의 배열
// slugs: GenRank에서 같은 게임을 가리키는 항목
// find: 붙여 넣은 글에서 이 게임으로 읽을 다른 이름. name 과 slugs 는 저절로 들어간다
const MLU = "https://www.meeplelikeus.co.uk/", WP = "https://en.wikipedia.org/wiki/", UBG = "https://www.ultraboardgames.com/";
const mlu = (p) => ["Meeple Like Us 접근성 리뷰", `${MLU}${p}-accessibility-teardown/`];
const wp = (p) => ["위키백과(영어)", WP + p];
const ubg = (p) => ["UltraBoardGames 규칙", `${UBG}${p}/game-rules.php`];

export const PALETTE = {
  빨강: "#d7262b", 주황: "#f07d1a", 노랑: "#f6c915", 초록: "#2f9e44", 파랑: "#1f63c4", 보라: "#7b3fa0",
  검정: "#1c1c1c", 하양: "#f4f4f0", 갈색: "#8a5a2b", 분홍: "#e87ba8", 베이지: "#d9c39a",
};

export const games = [
  {
    id: "halli-galli", name: "할리갈리", slugs: ["할리갈리"], find: ["Halli Galli"], need: "no", guess: true, shape: ["banana", "strawberry", "lime", "plum"], photo: "halligalli",
    colors: ["노랑", "빨강", "초록", "보라"],
    use: "같은 과일이 다섯 개 보이면 종을 칩니다. 색이 아니라 과일 모양을 셉니다.",
    cue: "바나나, 딸기, 라임, 자두의 모양이 모두 다릅니다.",
    act: "“초록이 다섯 개”라고 말하지 말고 “라임이 다섯 개”라고 과일 이름으로 불러 주세요.",
    src: [["위키백과(독일어)", "https://de.wikipedia.org/wiki/Halli_Galli"]],
  },
  {
    id: "spot-it", name: "스팟 잇! (도블)", slugs: ["스팟-잇", "도블"], find: ["Spot it", "Dobble"], need: "no", guess: false, shape: "token", colors: [],
    use: "카드 두 장에서 똑같은 그림을 먼저 찾습니다.",
    cue: "그림 모양이 모두 달라서 색에만 기대는 그림이 없습니다. 다만 색으로 먼저 훑는 사람보다 느려서, 접근성 리뷰는 D 등급을 주었습니다.",
    act: "속도로 겨루면 아이가 불리합니다. 카드 한 장을 펴 놓고 차례를 정해 한 명씩 찾는 방식으로 해 보세요.",
    src: [mlu("dobble-2009")],
  },
  {
    id: "da-vinci-code", name: "다빈치 코드", slugs: ["다빈치-코드"], find: ["Da Vinci Code"], need: "no", guess: true, shape: "tile", colors: ["검정", "하양"],
    use: "검은 타일과 흰 타일에 적힌 숫자를 추리합니다.",
    cue: "색이 검정과 하양뿐이라 밝기로 갈립니다.",
    act: "따로 준비할 것이 없습니다.",
    src: [ubg("davinci-code")],
  },
  {
    id: "penguin-trap", name: "펭귄 얼음 깨기", slugs: ["펭귄-얼음-깨기", "펭귄트랩"], find: ["Penguin Trap"], need: "part", guess: true, shape: "hex", colors: ["파랑", "하양"],
    use: "돌림판이 가리킨 색의 얼음을 망치로 두드립니다.",
    cue: "파랑과 하양은 밝기 차이가 큽니다. 색 말고 다른 표시가 있는지는 확인하지 못했습니다.",
    act: "돌림판이 멈추면 어른이 “진한 얼음”, “하얀 얼음”이라고 밝기로 불러 주세요.",
    n: 2, src: [["RulesPal 규칙", "https://rulespal.com/penguin-trap/rulebook"]],
  },
  {
    id: "splendor", name: "스플렌더", slugs: ["스플렌더"], find: ["Splendor"], need: "no", guess: false, shape: "gem", colors: ["빨강", "초록", "파랑", "하양", "검정"],
    use: "보석 토큰을 모아 같은 보석이 그려진 카드를 삽니다.",
    cue: "카드와 토큰에 보석 모양이 그려져 있습니다. 접근성 리뷰는 A 등급입니다. 보석 그림이 없는 판도 있다고 합니다.",
    act: "상자를 열어 토큰에 보석 그림이 있는지 먼저 보세요. 없으면 아래에서 표시를 만들어 붙이면 됩니다.",
    n: 7, src: [mlu("splendor-2014"), ["Colorblind Games 리뷰", "https://colorblindgames.com/2019/02/05/colorblind-review-splendor/"]],
  },
  {
    id: "uno", name: "우노", slugs: ["우노", "우노-카드게임"], find: ["UNO"], need: "part", guess: true, shape: "card", colors: ["빨강", "노랑", "초록", "파랑"],
    use: "앞사람이 낸 카드와 색이나 숫자가 같은 카드를 냅니다.",
    cue: "2024년부터 색마다 도형을 넣은 판이 차례로 나왔습니다. 옛 판은 숫자로만 맞출 수 있어 낼 수 있는 카드를 놓치기 쉽습니다.",
    act: "새로 산다면 포장에 색각 접근성 배지가 있는 판을 고르세요. 집에 옛 판이 있으면 카드 모서리에 표시를 붙이세요.",
    n: 25, src: [["마텔 안내(영어)", "https://shop.mattel.com/pages/mattel-games-colorblind-accessibility-faqs"], wp("Uno_(card_game)")],
  },
  {
    id: "rummikub", name: "루미큐브", slugs: ["루미큐브", "류미큐브-클래식"], find: ["Rummikub", "류미큐브"], need: "yes", guess: true, shape: "number", photo: "rummikub",
    colors: ["검정#0b110d", "빨강#b9230b", "주황#eb7b1a", "파랑#1181cd"],
    use: "같은 색으로 숫자를 잇거나, 같은 숫자를 서로 다른 색으로 모읍니다. 두 방법 모두 색을 알아야 합니다.",
    cue: "일반판 타일에는 숫자뿐입니다. 색마다 점무늬를 넣은 「비욘드 컬러」 판이 따로 있습니다.",
    act: "숫자가 작고 획이 가늘어서 큰 색판보다 가리기 어렵습니다. 타일 앞면 아래쪽에 표시를 붙이면 확실합니다.",
    n: 26, src: [["루미큐브 제조사(비욘드 컬러)", "https://rummikub.com/?p=17"], ["Pagat 규칙", "https://www.pagat.com/rummy/rummikub.html"]],
  },
  {
    id: "ubongo", name: "우봉고", slugs: ["우봉고"], find: ["Ubongo"], need: "part", guess: true, shape: "gem", colors: ["빨강", "파랑", "초록", "갈색"],
    use: "조각으로 퍼즐을 채운 뒤 보석을 가져옵니다. 점수가 보석 색에 따라 갈립니다.",
    cue: "퍼즐 자체는 조각 모양으로 풉니다. 보석을 가를 다른 표시는 찾지 못했습니다.",
    act: "보석을 색깔별로 다른 그릇에 나누어 담고, 그릇에 표시를 붙이세요. 보석마다 붙이지 않아도 됩니다.",
    n: 1, src: [ubg("ubongo")],
  },
  {
    id: "dixit", name: "딕싯", slugs: ["딕싯"], find: ["Dixit"], need: "part", guess: false, shape: "pawn", colors: [],
    use: "그림 카드를 보고 이야기를 짓습니다. 색은 점수판의 토끼 말과 투표 토큰에만 쓰입니다.",
    cue: "여섯 사람의 말이 색으로만 갈립니다. 그림 카드를 즐기는 데는 문제가 없습니다.",
    act: "점수 말을 어른이 옮겨 주거나, 아이의 말과 토큰에만 표시를 하나 붙이세요.",
    n: 1, src: [mlu("dixit"), ubg("dixit")],
  },
  {
    id: "blokus", name: "블로커스", lit: true, slugs: ["blokus-2", "블로커스"], find: ["Blokus"], need: "yes", guess: true, shape: "poly", photo: "blokus",
    colors: ["빨강#a8160c", "초록#17593f", "노랑#b59006", "파랑#192f81"],
    use: "내 색 조각을 모서리끼리만 닿게 이어 놓습니다. 어느 조각이 누구 것인지 색으로만 압니다.",
    cue: "옛 판은 네 색의 조각 모양이 모두 같습니다. 2024년 개정판은 조각에 무늬를 넣었습니다.",
    act: "빨강과 초록 가운데 한 색에만 표시를 붙이세요. 스물한 조각이면 끝나고, 나머지 색은 그대로 둬도 됩니다.",
    n: 21, src: [wp("Blokus"), ["Dieline 기사(개정판)", "https://thedieline.com/80-of-mattels-games-will-be-colorblind-accessible-by-the-end-of-the-year"]],
  },
  {
    id: "first-orchard", name: "퍼스트 오차드", slugs: ["first-orchard-2", "first-orchard"], find: ["첫 번째 과수원"], need: "yes", guess: true, shape: ["apple", "apple", "pear", "plum"], colors: ["빨강", "초록", "노랑", "파랑"],
    use: "주사위에 나온 색의 과일을 따서 바구니에 담습니다.",
    cue: "배와 자두는 모양이 다르지만 사과가 빨강과 초록 두 가지입니다. 주사위의 색 면에는 다른 표시를 찾지 못했습니다.",
    act: "주사위의 네 색 면과 나무 네 그루에 같은 표시를 하나씩 붙이세요. 여덟 개면 끝납니다.",
    n: 2, src: [["Meeple Mountain 리뷰", "https://www.meeplemountain.com/reviews/first-orchard-game-review/"]],
  },
  {
    id: "outfoxed", name: "아웃폭스드", slugs: ["outfoxed-2", "outfoxed", "아웃폭스드"], need: "part", guess: true, shape: "token", colors: ["빨강", "초록"],
    use: "여우 용의자가 단서에 맞는지 판독기를 열어 봅니다. 판독기 창이 색으로 답합니다.",
    cue: "용의자는 옷과 소지품 그림으로 갈립니다. 판독기 창만 색에 기댑니다. 판에 따라 창의 색이 다릅니다.",
    act: "협동 게임이니 판독기는 어른이나 다른 아이가 함께 읽어 주세요.",
    n: 1, src: [["Geeky Hobbies 규칙", "https://www.geekyhobbies.com/outfoxed-board-game-rules-and-instructions-for-how-to-play/"], ubg("outfoxed")],
  },
  {
    id: "jenga", name: "젠가", slugs: ["젠가"], find: ["Jenga"], need: "no", guess: true, shape: "block", colors: [],
    use: "나무 블록을 빼서 위에 올립니다.", cue: "색을 쓰지 않습니다.",
    act: "색 주사위가 들어 있는 변형판인지만 확인하세요. 기본판은 그대로 하면 됩니다.",
    src: [["해즈브로 설명서", "https://instructions.hasbro.com/en-us/instruction/classic-jenga"]],
  },
  {
    id: "qwirkle", name: "쿼클", slugs: ["qwirkle-2", "쿼클"], need: "yes", guess: false, shape: "qwirkle", colors: ["빨강", "주황", "노랑", "초록", "파랑", "보라"],
    use: "색이 같거나 모양이 같은 타일을 이어 놓습니다. 여섯 색을 모두 가려야 합니다.",
    cue: "일반판의 모양은 색과 따로 노는 속성이라 도움이 되지 않습니다. 타일 안쪽 무늬로 색을 알려 주는 색각 배려판이 따로 나옵니다.",
    act: "새로 산다면 「Color Blind Friendly」 판을 찾으세요. 집에 있는 판은 색마다 표시를 붙여야 합니다.",
    n: 18, src: [["Colorblind Games", "https://colorblindgames.com/2019/11/21/modifying-games-for-vision-challenged-players-qwirkle-and-incan-gold/"], wp("Qwirkle")],
  },
  {
    id: "zingo", name: "징고!", slugs: ["zingo-2", "zingo"], need: "no", guess: true, shape: "card", colors: [],
    use: "나온 타일의 그림과 단어를 내 판에서 찾습니다.", cue: "그림으로 맞춥니다. 색은 난이도를 가르는 데만 쓰입니다.",
    act: "난이도 면은 어른이 골라서 놓아 주세요.",
    src: [["Geeky Hobbies 규칙", "https://www.geekyhobbies.com/zingo-board-game-rules/"]],
  },
  {
    id: "loopin-louie", name: "루핑루이", slugs: ["루핑루이"], find: ["Loopin Louie"], need: "no", guess: true, shape: "token", colors: [],
    use: "빙빙 도는 비행기를 튕겨 내 토큰을 지킵니다.", cue: "내 토큰이 내 손잡이 옆에 있어서 자리로 압니다.",
    act: "따로 준비할 것이 없습니다.",
    src: [["Geeky Hobbies 규칙", "https://www.geekyhobbies.com/loopin-louie-board-game-review-and-rules/"]],
  },
  {
    id: "ticket-to-ride-europe", name: "티켓 투 라이드 유럽", slugs: ["티켓투라이드-유럽"], find: ["티켓 투 라이드", "Ticket to Ride"], need: "part", guess: false, shape: "train", photo: "ttr",
    colors: ["빨강#df260a", "노랑#dca606", "파랑#224f6f", "초록", "검정"],
    use: "카드를 모아 같은 색 노선에 기차를 놓습니다.",
    cue: "카드와 노선에는 색마다 다른 기호가 있습니다. 플레이어 기차만 색으로 갈립니다. 접근성 리뷰는 B 등급입니다.",
    act: "기차 색을 고를 때 아이 눈에 멀어 보이는 두 색을 먼저 나누어 가지세요. 표시를 붙이지 않아도 됩니다.",
    n: 45, src: [mlu("ticket-to-ride-europe"), wp("Ticket_to_Ride:_Europe")],
  },
  {
    id: "catan", name: "카탄", slugs: ["카탄"], find: ["Catan"], need: "part", guess: false, shape: "house", colors: ["빨강", "주황", "파랑", "하양"],
    use: "자원을 모아 길과 마을을 짓습니다.",
    cue: "땅은 그림으로 갈립니다. 누구의 마을인지는 말 색으로만 압니다. 접근성 리뷰는 B 등급입니다.",
    act: "세 명이면 빨강과 주황 가운데 하나를 빼고 하세요. 네 명이면 주황 말에 표시를 붙이세요.",
    n: 24, src: [mlu("catan-1995"), ubg("catan")],
  },
  {
    id: "codenames", name: "코드네임", slugs: ["코드네임"], find: ["Codenames"], need: "no", guess: false, shape: "card", colors: ["빨강", "파랑", "베이지", "검정"],
    use: "단어 카드에서 우리 팀 요원을 찾습니다.", cue: "요원 카드는 그림이 다르고, 팀장이 보는 정답표에는 기호가 있습니다. 접근성 리뷰는 A+ 등급입니다.",
    act: "따로 준비할 것이 없습니다.",
    src: [mlu("codenames-2015")],
  },
  {
    id: "azul", name: "아줄", slugs: ["아줄"], find: ["Azul"], need: "no", guess: false, shape: "tile", colors: ["파랑", "노랑", "빨강", "검정", "하양"],
    use: "같은 종류의 타일을 모아 벽을 채웁니다.", cue: "파랑과 빨강만 민무늬이고 나머지는 무늬가 있습니다. 접근성 리뷰는 A- 등급입니다.",
    act: "파랑과 빨강은 색 차이가 커서 대개 문제가 없습니다. 걱정되면 빨강 타일에만 표시를 붙이세요.",
    n: 20, src: [mlu("azul-2017")],
  },
  {
    id: "great-dalmuti", name: "달무티", slugs: ["달무티"], find: ["Great Dalmuti"], need: "no", guess: true, shape: "card", colors: [],
    use: "앞사람보다 높은 계급의 카드를 냅니다.", cue: "카드마다 계급 숫자가 적혀 있습니다.", act: "따로 준비할 것이 없습니다.",
    src: [wp("The_Great_Dalmuti")],
  },
  {
    id: "serpentina", name: "서펜티나", slugs: ["서펜티나"], need: "yes", guess: true, shape: "snake", colors: ["빨강", "노랑", "초록", "파랑", "보라"],
    use: "같은 색끼리 이어 뱀을 만듭니다.", cue: "색 말고 다른 표시를 찾지 못했습니다. 색 이름은 설명서 예시에 나온 다섯 가지입니다.",
    act: "카드 양쪽 끝의 색마다 표시를 붙이세요. 이어 붙일 끝에 표시가 와야 도움이 됩니다.",
    n: 20, src: [ubg("hisss"), ["Philibert 상품 설명", "https://www.philibertnet.com/en/gigamic/40336-serpentina-3421272423026.html"]],
  },
  {
    id: "pandemic", name: "팬데믹", slugs: ["팬데믹"], find: ["Pandemic", "판데믹"], need: "part", guess: false, shape: "cube", colors: ["파랑", "노랑", "검정", "빨강"],
    use: "네 가지 질병 큐브가 번지지 않게 막습니다.", cue: "카드에는 도시 이름이 있습니다. 큐브는 색으로만 갈립니다. 접근성 리뷰는 C- 등급이고, 큐브 색은 그럭저럭 갈린다고 합니다.",
    act: "큐브를 색깔별 그릇에 나누어 담고 그릇에 표시를 붙이세요. 협동 게임이라 서로 불러 주어도 됩니다.",
    n: 1, src: [mlu("pandemic"), ubg("pandemic")],
  },
  {
    id: "kingdomino", name: "킹도미노", slugs: ["킹도미노"], find: ["Kingdomino"], need: "part", guess: false, shape: "pawn", colors: ["분홍", "노랑", "초록", "파랑"],
    use: "땅 타일을 이어 왕국을 넓힙니다.", cue: "땅은 대개 그림으로 갈리지만 풀밭과 밀밭이 비슷합니다. 왕 말은 색으로만 갈립니다.",
    act: "풀밭과 밀밭 타일을 하나씩 꺼내 그림이 어떻게 다른지 먼저 보여 주세요.",
    n: 2, src: [mlu("kingdomino-2016"), ubg("kingdomino")],
  },
  {
    id: "candy-land", name: "캔디랜드", slugs: ["candy-land-2", "candy-land", "캔디랜드"], need: "yes", guess: true, shape: "candy", colors: ["빨강", "보라", "노랑", "파랑", "주황", "초록"],
    use: "뽑은 카드와 같은 색 칸으로 말을 옮깁니다. 글자도 숫자도 없습니다.", cue: "이름이 있는 특별한 칸을 빼면 색 말고 다른 표시를 찾지 못했습니다.",
    act: "카드와 길 칸에 같은 표시를 붙이세요. 붙이기 전에는 아이가 색을 몰라서 틀린 것인지 규칙을 몰라서 틀린 것인지 알 수 없습니다.",
    n: 24, src: [wp("Candy_Land")],
  },
  {
    id: "set", name: "세트", slugs: ["세트"], find: ["세트 (SET)"], need: "yes", guess: false, shape: "set", colors: ["빨강", "초록", "보라"],
    use: "색, 모양, 개수, 무늬가 모두 같거나 모두 다른 석 장을 찾습니다.", cue: "색이 네 가지 조건 가운데 하나라 피할 수 없습니다. 규칙 사이트 Pagat도 색각이상이 있으면 하기 어려울 수 있다고 적었습니다.",
    act: "한 색 카드만 골라 27장으로 먼저 해 보세요. 남는 조건이 셋이라 규칙이 그대로 살아 있습니다.",
    n: 27, src: [["Pagat 규칙", "https://pagat.com/com/set.html"], wp("Set_(card_game)")],
  },
  {
    id: "hanabi", name: "하나비", slugs: ["하나비-보드게임", "하나비"], find: ["Hanabi"], need: "yes", guess: false, shape: "firework", photo: "hanabi",
    colors: ["빨강#db565d", "초록#0db99b", "노랑", "파랑#0eb5ec", "하양#e2fefe"],
    use: "서로의 카드 색과 숫자를 말로 알려 주며 순서대로 냅니다.", cue: "색마다 불꽃 모양이 다르지만 서로 비슷하고 부를 이름도 없습니다. 접근성 리뷰는 D 등급이며 권하지 않는다고 했습니다.",
    act: "카드에 표시를 붙이고, 색 대신 표시 이름으로 알려 주기로 약속하세요.",
    n: 10, src: [mlu("hanabi-2010"), wp("Hanabi_(card_game)")],
  },
];
