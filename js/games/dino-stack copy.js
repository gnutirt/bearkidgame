const {
  Engine,
  Render,
  World,
  Bodies,
  Body,
  Events,
  Runner,
  Vertices,
  Svg
} = Matter;

/* =========================
   BASIC SETUP
   ========================= */
const canvas = document.getElementById("gameCanvas");
canvas.width = 520;          // ⬅️ rộng hơn
canvas.height = 720;         // ⬅️ cao hơn

const engine = Engine.create();
engine.gravity.y = 1.1;      // ⬅️ nhẹ hơn cho bé

const render = Render.create({
  canvas,
  engine,
  options: {
    width: canvas.width,
    height: canvas.height,
    wireframes: false,
    background: "transparent"
  }
});

/* =========================
   RUNNER (FIX DEPRECATED)
   ========================= */
const runner = Runner.create();
Runner.run(runner, engine);
Render.run(render);

/* =========================
   WORLD OBJECTS
   ========================= */
const groundHeight = 140;

const ground = Bodies.rectangle(
  canvas.width / 2,
  canvas.height - groundHeight / 2,
  canvas.width,
  groundHeight,
  {
    isStatic: true,
    friction: 1,
    render: {
      sprite: {
        texture: "../../assets/dino_stack/images/base.png",
        xScale: canvas.width / 600,
        yScale: groundHeight / 200
      }
    }
  }
);

World.add(engine.world, ground);

/* =========================
   DINO DATA
   ========================= */
const DINO_SVGS = Array.from({ length: 16 }, (_, i) =>
  `../../assets/dino_stack/images/dino_${i + 1}.svg`
);

const DINO_SCALE = 0.32;      // ⬅️ scale hợp lý
const DINO_MARGIN = 50;

let currentDino = null;
let score = 0;
let isGameOver = false;

/* =========================
   SPAWN DINO (SVG POLYGON)
   ========================= */
function spawnDino() {
  if (isGameOver) return;

  const svgSrc = DINO_SVGS[Math.floor(Math.random() * DINO_SVGS.length)];

  fetch(svgSrc)
    .then(res => res.text())
    .then(svgText => {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.innerHTML = svgText;

      const path = svg.querySelector("path");
      if (!path) return;

      let vertices = Svg.pathToVertices(path, 25);

      // ⬅️ scale polygon
      Vertices.scale(vertices, DINO_SCALE, DINO_SCALE);

      currentDino = Bodies.fromVertices(
        canvas.width / 2,
        120,
        vertices,
        {
          friction: 1,
          frictionAir: 0.03,
          restitution: 0,
          density: 0.003,
          chamfer: { radius: 4 }, // ⬅️ bo cạnh → đứng vững
          render: {
            sprite: {
              texture: svgSrc,
              xScale: DINO_SCALE,
              yScale: DINO_SCALE
            }
          }
        },
        true
      );

      Body.setStatic(currentDino, true);
      Body.setAngle(currentDino, 0);

      World.add(engine.world, currentDino);
    });
}

/* =========================
   DROP DINO
   ========================= */
function dropDino() {
  if (!currentDino || isGameOver) return;

  Body.setStatic(currentDino, false);
  Body.setAngularVelocity(currentDino, 0);
  Body.setAngularDamping(currentDino, 0.95);
  Body.setVelocity(currentDino, { x: 0, y: 0 });

  currentDino = null;
  score++;
  document.getElementById("score").textContent = score;

  setTimeout(spawnDino, 1000);
}

/* =========================
   TOUCH / DRAG (KIDS)
   ========================= */
let isDragging = false;

canvas.addEventListener("pointerdown", () => {
  if (currentDino && !isGameOver) isDragging = true;
});

canvas.addEventListener("pointermove", (e) => {
  if (!isDragging || !currentDino) return;

  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;

  Body.setPosition(currentDino, {
    x: Math.max(DINO_MARGIN, Math.min(canvas.width - DINO_MARGIN, x)),
    y: currentDino.position.y
  });
});

canvas.addEventListener("pointerup", () => {
  if (isDragging && currentDino && !isGameOver) dropDino();
  isDragging = false;
});

/* =========================
   GAME OVER CHECK
   ========================= */
Events.on(engine, "afterUpdate", () => {
  if (isGameOver) return;

  engine.world.bodies.forEach(b => {
    if (!b.isStatic && b.position.y > canvas.height + 120) {
      triggerGameOver();
    }
  });
});

/* =========================
   GAME OVER POPUP
   ========================= */
function triggerGameOver() {
  isGameOver = true;
  engine.timing.timeScale = 0;

  document.getElementById("finalScore").textContent = score;
  document.getElementById("gameOverPopup").classList.remove("hidden");
}

/* =========================
   RESTART
   ========================= */
document.getElementById("restartBtn").onclick = () => {
  location.reload();
};

/* =========================
   START
   ========================= */
spawnDino();
