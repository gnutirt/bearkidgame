const games = [
  {
    id: "match_card",
    icon: "🧠",
    name: "Match Card",
    desc: "Rèn trí nhớ",
    link: "games_pages/match_card/match-card.html"
  },
    {
    id: "match_card_num",
    icon: "🔢",
    name: "Match Number",
    desc: "Rèn trí nhớ số",
    link: "games_pages/match_card_num/match-card-num.html"
  },
    {
    id: "dino_stack",
    icon: "🦖",
    name: "Dino Stack",
    desc: "Xếp Hình Khủng Long",
    link: "games_pages/dino_stack/dino-stack.html"
  },
  {
    id: "coming_soon",
    icon: "➕",
    name: "Sắp có",
    desc: "Trò chơi mới",
    link: "#",
    disabled: true
  }
];

const gameList = document.getElementById("gameList");

games.forEach(game => {
  const card = document.createElement(game.disabled ? "div" : "a");

  card.className = "game-card";
  if (!game.disabled) card.href = game.link;
  if (game.disabled) card.style.opacity = "0.5";

  card.innerHTML = `
    <div class="game-icon">${game.icon}</div>
    <div class="game-name">${game.name}</div>
    <div class="game-desc">${game.desc}</div>
  `;

  gameList.appendChild(card);
});
