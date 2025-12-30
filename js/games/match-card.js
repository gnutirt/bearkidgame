/* =========================
   MATCH CARD – AUTO LEVEL
   ========================= */

const IMAGES = ["dog.png","cat.png","lion.png","tiger.png"];
const ICONS  = ["🐶","🐱","🦁","🐯","🐵","🐸","🐼","🦊"];
const IMAGE_PATH = "../../assets/match_card/images/";

const LEVELS = [
  { name:"Easy",   pairs:2, cols:4 },
  { name:"Medium", pairs:3, cols:4 },
  { name:"Hard",   pairs:4, cols:4 },
  { name:"Expert", pairs:8, cols:6 },
];

let currentLevel = 0;
let cards = [];
let firstCard = null;
let lockBoard = false;
let matchedCount = 0;

/* =========================
   START GAME
   ========================= */
function startGame() {
  const board = document.getElementById("gameBoard");
  const levelInfo = document.getElementById("levelInfo");

  board.innerHTML = "";
  matchedCount = 0;
  firstCard = null;
  lockBoard = false;

  const level = LEVELS[currentLevel];
  levelInfo.textContent = `Level: ${level.name}`;

  board.style.gridTemplateColumns = `repeat(${level.cols}, 1fr)`;

  const assets = [
    ...IMAGES.map(v => ({type:"img", val:v})),
    ...ICONS.map(v => ({type:"icon", val:v}))
  ];

  const selected = assets.slice(0, level.pairs);
  cards = [...selected, ...selected].sort(() => Math.random() - 0.5);

  cards.forEach(asset => {
    const card = document.createElement("div");
    card.className = "card";

    const inner = document.createElement("div");
    inner.className = "card-inner";

    const front = document.createElement("div");
    front.className = "card-face card-front";
    front.textContent = "❓";

    const back = document.createElement("div");
    back.className = "card-face card-back";

    if (asset.type === "img") {
      const img = document.createElement("img");
      img.src = IMAGE_PATH + asset.val;
      back.appendChild(img);
    } else {
      const span = document.createElement("span");
      span.className = "icon";
      span.textContent = asset.val;
      back.appendChild(span);
    }

    inner.append(front, back);
    card.appendChild(inner);
    card.onclick = () => flipCard(card, asset.val);

    board.appendChild(card);
  });
}

/* =========================
   FLIP LOGIC
   ========================= */
function flipCard(card, value) {
  if (lockBoard || card.classList.contains("flipped")) return;

  card.classList.add("flipped");

  if (!firstCard) {
    firstCard = { card, value };
    return;
  }

  if (firstCard.value === value) {
    // MATCH THÀNH CÔNG
    firstCard.card.classList.add("matched");
    card.classList.add("matched");

    // 🎆 tạo hiệu ứng sao
    createStars(firstCard.card);
    createStars(card);

    setTimeout(() => {
    firstCard.card.classList.add("hide");
    card.classList.add("hide");
    }, 400);

    matchedCount += 2;
    firstCard = null;


    if (matchedCount === cards.length) {
      showWin();
    }
  } else {
    lockBoard = true;
    setTimeout(() => {
      firstCard.card.classList.remove("flipped");
      card.classList.remove("flipped");
      firstCard = null;
      lockBoard = false;
    }, 800);
  }
}

/* =========================
   POPUP & LEVEL FLOW
   ========================= */
function showWin() {
  document.getElementById("popupText").textContent =
    `Hoàn thành ${LEVELS[currentLevel].name}!`;
  document.getElementById("winPopup").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function nextLevel() {
  document.getElementById("winPopup").classList.add("hidden");
  document.body.style.overflow = "";

  if (currentLevel < LEVELS.length - 1) {
    currentLevel++;
  } else {
    currentLevel = 0; // hoặc giữ Expert
  }

  startGame(); // ✅ CHƠI LIỀN
}

/* =========================
   AUTO START
   ========================= */
window.onload = startGame;
function createStars(card) {
  const rect = card.getBoundingClientRect();

  for (let i = 0; i < 6; i++) {
    const star = document.createElement("div");
    star.className = "star";
    star.textContent = "⭐";

    // vị trí giữa card
    star.style.left = rect.left + rect.width / 2 + "px";
    star.style.top = rect.top + rect.height / 2 + "px";

    // random hướng bay
    star.style.setProperty("--dx", Math.random());
    star.style.setProperty("--dy", Math.random());

    document.body.appendChild(star);

    setTimeout(() => star.remove(), 600);
  }
}
