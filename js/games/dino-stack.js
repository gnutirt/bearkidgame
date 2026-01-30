const {
  Engine,
  Render,
  World,
  Bodies,
  Body,
  Events,
  Svg,
  Vertices
} = Matter;

/* =========================
   CONFIG
   ========================= */
const CANVAS_WIDTH  = 460;
const CANVAS_HEIGHT = 600;

const GRAVITY_Y     = 1.2;
const GROUND_HEIGHT = 120;

const DINO_SCALE    = 0.35;
const DINO_MARGIN   = 40;
const SPAWN_DELAY   = 900;

const DINO_PATH = "../../assets/dino_stack/images/";
const DINO_SVGS = Array.from({ length: 15 }, (_, i) =>
  `${DINO_PATH}dino_${i + 1}.svg`
);

/* =========================
   CANVAS & ENGINE
   ========================= */
const canvas = document.getElementById("gameCanvas");
canvas.width  = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const engine = Engine.create();
engine.gravity.y = GRAVITY_Y;

const render = Render.create({
  canvas,
  engine,
  options: {
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    wireframes: false,
    background: "transparent"
  }
});

/* =========================
   WORLD OBJECTS
   ========================= */
const ground = Bodies.rectangle(
  CANVAS_WIDTH / 2,
  CANVAS_HEIGHT - GROUND_HEIGHT / 2,
  CANVAS_WIDTH,
  GROUND_HEIGHT,
  {
    isStatic: true,
    render: {
      sprite: {
        texture: `${DINO_PATH}base.png`,
        xScale: CANVAS_WIDTH / 600,
        yScale: GROUND_HEIGHT / 200
      }
    }
  }
);

World.add(engine.world, ground);

/* =========================
   GAME STATE
   ========================= */
let currentDino = null;
let score = 0;
let isGameOver = false;
let isDragging = false;

/* =========================
   SPAWN DINO (SVG → POLYGON)
   ========================= */
function spawnDino() {
  if (isGameOver) return;

  const svgSrc = randomItem(DINO_SVGS);

  fetch(svgSrc)
    .then(res => res.text())
    .then(svgText => {
      const parser = new DOMParser();
      const svgDoc = parser.parseFromString(svgText, "image/svg+xml");
      const path = svgDoc.querySelector("path");
      if (!path) return;

      let vertices = Svg.pathToVertices(path, 20);
      Vertices.scale(vertices, DINO_SCALE, DINO_SCALE);

      currentDino = Bodies.fromVertices(
        CANVAS_WIDTH / 2,
        100,
        vertices,
        {
          friction: 0.9,
          frictionAir: 0.02,
          restitution: 0.02,
          density: 0.002,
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
      World.add(engine.world, currentDino);
    });
}

/* =========================
   DROP DINO
   ========================= */
function dropDino() {
  if (!currentDino || isGameOver) return;

  Body.setStatic(currentDino, false);
  Body.setVelocity(currentDino, { x: 0, y: 0 });
  Body.setAngularVelocity(currentDino, 0);
  Body.setAngularDamping(currentDino, 0.9);

  currentDino = null;
  score++;
  updateScore();

  setTimeout(spawnDino, SPAWN_DELAY);
}

/* =========================
   TOUCH / DRAG CONTROL
   ========================= */
canvas.addEventListener("pointerdown", () => {
  if (currentDino && !isGameOver) isDragging = true;
});

canvas.addEventListener("pointermove", e => {
  if (!isDragging || !currentDino) return;

  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;

  Body.setPosition(currentDino, {
    x: clamp(x, DINO_MARGIN, CANVAS_WIDTH - DINO_MARGIN),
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

  engine.world.bodies.forEach(body => {
    if (!body.isStatic && body.position.y > CANVAS_HEIGHT + 80) {
      triggerGameOver();
    }
  });
});

/* =========================
   GAME OVER
   ========================= */
function triggerGameOver() {
  if (isGameOver) return;

  isGameOver = true;
  engine.timing.timeScale = 0;

  document.getElementById("finalScore").textContent = score;
  document.getElementById("gameOverPopup").classList.remove("hidden");
}

/* =========================
   UI HELPERS
   ========================= */
function updateScore() {
  document.getElementById("score").textContent = score;
}

document.getElementById("restartBtn").onclick = () => location.reload();

/* =========================
   UTILS
   ========================= */
function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/* =========================
   START
   ========================= */
spawnDino();
Engine.run(engine);
Render.run(render);
