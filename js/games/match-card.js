/* =========================
   MATCH CARD – AUTO LEVEL (FIXED)
   ========================= */

const IMAGES = ["dog.png","cat.png","lion.png","tiger.png"];
const ANIMALS = [
  "🐶","🐱","🦁","🐯","🐵","🐸","🐼","🦊",
  "🐰","🐮","🐷","🐔","🦄","🐨","🐙","🐢"
];
const WEATHER = [
  "☀️",  // nắng
  "🌤️", // nắng nhẹ
  "🌥️", // nhiều mây
  "☁️",  // mây
  "🌧️", // mưa
  "⛈️", // mưa giông
  "❄️",  // tuyết
  "🌈", // cầu vồng
  "💨", // gió
  "🌪️"  // lốc xoáy
];
const FUN_ICONS = [
  "⭐","❤️","🍎","🍌","🍓","🚗","🚕","✈️",
  "⚽","🏀","🎈","🎁","🎵","🎨","🧩","🪁"
];
const THEMES = [ANIMALS, WEATHER, FUN_ICONS];
const ICONS = THEMES[Math.floor(Math.random() * THEMES.length)];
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
    const ICONS = THEMES[Math.floor(Math.random() * THEMES.length)];
    const board = document.getElementById("gameBoard");
    const levelInfo = document.getElementById("levelInfo");

  board.innerHTML = "";
  matchedCount = 0;
  firstCard = null;
  lockBoard = false;

  const level = LEVELS[currentLevel];
  levelInfo.textContent = `Level: ${level.name}`;
  board.style.gridTemplateColumns = `repeat(${level.cols}, 144px)`;
  board.style.justifyContent = "center";

  const assets = [
    ...IMAGES.map(v => ({ type:"img",  val:v })),
    ...ICONS.map(v  => ({ type:"icon", val:v }))
  ];

 
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  const selected = shuffle([...assets]).slice(0, level.pairs);
  cards = shuffle([...selected, ...selected]);

  cards.forEach(asset => {
    const card = document.createElement("div");
    card.className = "card";

    const scale = document.createElement("div");
    scale.className = "card-scale";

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
    scale.appendChild(inner);
    card.appendChild(scale);

    card.onclick = () => flipCard(card, asset.val);
    board.appendChild(card);
  });
}

/* =========================
   FLIP LOGIC
   ========================= */
function flipCard(card, value) {
  if (
    lockBoard ||
    card.classList.contains("flipped") ||
    card.classList.contains("matched")
  ) return;

  card.classList.add("flipped");

  if (!firstCard) {
    firstCard = { card, value };
    return;
  }

  if (firstCard.value === value) {
    const card1 = firstCard.card;
    const card2 = card;

    card1.classList.add("matched");
    card2.classList.add("matched");

    createStars(card1);
    createStars(card2);

    setTimeout(() => {
    card1.classList.add("hide");
    card2.classList.add("hide");

    // KHÔNG remove → giữ vị trí grid
    card1.style.pointerEvents = "none";
    card2.style.pointerEvents = "none";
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

  currentLevel = (currentLevel + 1) % LEVELS.length;
  startGame();
}

/* =========================
   STARS
   ========================= */
function createStars(card) {
  const rect = card.getBoundingClientRect();

  for (let i = 0; i < 6; i++) {
    const star = document.createElement("div");
    star.className = "star";
    star.textContent = "⭐";

    star.style.left = rect.left + rect.width / 2 + "px";
    star.style.top  = rect.top  + rect.height / 2 + "px";

    star.style.setProperty("--dx", Math.random());
    star.style.setProperty("--dy", Math.random());

    document.body.appendChild(star);
    setTimeout(() => star.remove(), 600);
  }
}
function goHome() {
  window.location.href = "../../index.html";
}

/* =========================
   AUTO START
   ========================= */
window.onload = startGame;
