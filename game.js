const { Engine, Render, Runner, Bodies, Composite, Mouse, MouseConstraint, Events } = Matter;

const canvas = document.getElementById("gameCanvas");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight - 100;

const engine = Engine.create();
const world = engine.world;

const render = Render.create({
  canvas: canvas,
  engine: engine,
  options: {
    width: canvas.width,
    height: canvas.height,
    wireframes: false,
    background: '#e0f7fa'
  }
});
Render.run(render);

const runner = Runner.create();
Runner.run(runner, engine);

const ground = Bodies.rectangle(canvas.width / 2, canvas.height - 10, canvas.width, 20, { isStatic: true });
/*const ground1 = Bodies.rectangle(canvas.width / 2, canvas.height - 50, canvas.width/5, 20, { isStatic: true });
const ground2 = Bodies.rectangle(canvas.width / 4, canvas.height / 2, 300, 20, { isStatic: true });*/
Composite.add(world, ground);

let score = 0;
let timeLeft = 30;
let gameEnded = false;
let totalShapes = 0;
let removedShapes = 0;

const scoreDisplay = document.getElementById('score');
const timerDisplay = document.getElementById('timer');
scoreDisplay.textContent = score;
timerDisplay.textContent = timeLeft;

const overlay = document.createElement('div');
overlay.style.position = 'fixed';
overlay.style.top = '0';
overlay.style.left = '0';
overlay.style.width = '100%';
overlay.style.height = '100%';
overlay.style.backgroundColor = 'rgba(0,0,0,0.7)';
overlay.style.display = 'none';
overlay.style.flexDirection = 'column';
overlay.style.justifyContent = 'center';
overlay.style.alignItems = 'center';
overlay.style.zIndex = '1000';
overlay.innerHTML = `
  <h2 id="message" style="color: white; font-size: 48px; margin-bottom: 20px;"></h2>
  <button id="restartButton" style="padding: 10px 20px; font-size: 20px; cursor: pointer;">Restart</button>
`;
document.body.appendChild(overlay);

document.getElementById('restartButton').addEventListener('click', () => {
  location.reload();
});

const timerInterval = setInterval(() => {
  if (gameEnded) return;

  timeLeft--;
  timerDisplay.textContent = timeLeft;

  if (timeLeft <= 0) {
    clearInterval(timerInterval);
    checkGameResult();
  }
}, 1000);

function spawnRandomShape() {
  if (gameEnded || timeLeft <= 0) return;

  const x = Math.random() * (canvas.width - 40) + 20;
  const shapeType = Math.floor(Math.random() * 3);
  let shape;

  switch (shapeType) {
    case 0:
      shape = Bodies.circle(x, 0, 30, {
        restitution: 0.8,
        render: { fillStyle: 'yellow' }
      });
      break;
    case 1:
      shape = Bodies.rectangle(x, 0, 60, 40, {
        restitution: 0.8,
        render: { fillStyle: 'blue' }
      });
      break;
    case 2:
      shape = Bodies.polygon(x, 0, 3, 35, {
        restitution: 0.8,
        frictionAir: 0.010,
        render: { fillStyle: 'red' }
      });
      break;
  }

  totalShapes++;
  Composite.add(world, shape);
}

const mouse = Mouse.create(render.canvas);
const mouseConstraint = MouseConstraint.create(engine, {
  mouse: mouse,
  /*constraint: { stiffness: 0.2, }*/
});
Composite.add(world, mouseConstraint);

Events.on(mouseConstraint, "mousedown", function(event) {
  if (gameEnded) return;

  const mousePosition = event.mouse.position;
  const foundBodies = Matter.Query.point(Composite.allBodies(world), mousePosition);

  if (foundBodies.length > 0 && foundBodies[0] !== ground) {
    Composite.remove(world, foundBodies[0]);
    score += 10;
    removedShapes++;
    scoreDisplay.textContent = score;

    if (timeLeft <= 0 && removedShapes === totalShapes) {
      showEndMessage("You Win!");
    }
  }
});

Events.on(engine, "collisionStart", function(event) {
  if (gameEnded) return;

  const pairs = event.pairs;
  for (let pair of pairs) {
    const { bodyA, bodyB } = pair;
    if (bodyA === ground || bodyB === ground) {
      gameEnded = true;
      clearInterval(timerInterval);
      showEndMessage("Try Again");
      break;
    }
  }
});

function checkGameResult() {
  if (gameEnded) return;

  if (removedShapes === totalShapes) {
    showEndMessage("You Win!");
  } else {
    showEndMessage("Try Again");
  }
}

function showEndMessage(message) {
  gameEnded = true;
  document.getElementById('message').textContent = message;
  overlay.style.display = 'flex';
}

const shapeInterval = setInterval(() => {
  if (!gameEnded && timeLeft > 0) spawnRandomShape();
}, 1500);
