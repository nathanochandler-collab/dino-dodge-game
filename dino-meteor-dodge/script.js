const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 480;
canvas.height = 640;

let gameState = "title"; // title, playing, gameover
let score = 0;
let dino, meteors, keys, spawnTimer, difficulty;

const dinoImg = new Image();
dinoImg.src = 'dino.png';
const meteorImg = new Image();
meteorImg.src = 'meteor.png';

function resetGame() {
  dino = { x: canvas.width/2 - 20, y: canvas.height - 60, w: 40, h: 40, speed: 5 };
  meteors = [];
  keys = {};
  spawnTimer = 0;
  score = 0;
  difficulty = 1;
}

document.addEventListener('keydown', (e) => {
  if (gameState === "title" && e.key === "Enter") {
    resetGame();
    gameState = "playing";
  } else if (gameState === "gameover" && e.key.toLowerCase() === "r") {
    gameState = "title";
  }
  keys[e.key] = true;
});
document.addEventListener('keyup', (e) => { keys[e.key] = false; });

function spawnMeteor() {
  const size = 40;
  const x = Math.random() * (canvas.width - size);
  const speed = 2 + Math.random() * difficulty;
  meteors.push({ x, y: -size, w: size, h: size, speed });
}

function updateGame() {
  // Move dino
  if (keys["ArrowLeft"]) dino.x -= dino.speed;
  if (keys["ArrowRight"]) dino.x += dino.speed;
  dino.x = Math.max(0, Math.min(canvas.width - dino.w, dino.x));

  // Spawn meteors
  spawnTimer--;
  if (spawnTimer <= 0) {
    spawnMeteor();
    spawnTimer = 60 - Math.min(50, difficulty * 2);
  }

  // Update meteors
  for (let m of meteors) {
    m.y += m.speed;
  }

  // Collision detection
  for (let m of meteors) {
    if (dino.x < m.x + m.w &&
        dino.x + dino.w > m.x &&
        dino.y < m.y + m.h &&
        dino.y + dino.h > m.y) {
      gameState = "gameover";
    }
  }

  // Remove off-screen meteors
  meteors = meteors.filter(m => m.y < canvas.height);

  // Update score & difficulty
  score++;
  if (score % 300 === 0) difficulty += 0.5;
}

function drawTitle() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "white";
  ctx.font = "32px monospace";
  ctx.textAlign = "center";
  ctx.fillText("Dino Meteor Dodge", canvas.width/2, canvas.height/2 - 40);
  ctx.font = "20px monospace";
  ctx.fillText("Press Enter to Start", canvas.width/2, canvas.height/2 + 20);
}

function drawGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(dinoImg, dino.x, dino.y, dino.w, dino.h);
  for (let m of meteors) {
    ctx.drawImage(meteorImg, m.x, m.y, m.w, m.h);
  }
  ctx.fillStyle = "white";
  ctx.font = "16px monospace";
  ctx.fillText("Score: " + score, 60, 30);
}

function drawGameOver() {
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "red";
  ctx.font = "32px monospace";
  ctx.textAlign = "center";
  ctx.fillText("GAME OVER", canvas.width/2, canvas.height/2 - 40);
  ctx.fillStyle = "white";
  ctx.font = "20px monospace";
  ctx.fillText("Score: " + score, canvas.width/2, canvas.height/2);
  ctx.fillText("Press R to Restart", canvas.width/2, canvas.height/2 + 40);
}

function gameLoop() {
  if (gameState === "title") {
    drawTitle();
  } else if (gameState === "playing") {
    updateGame();
    drawGame();
  } else if (gameState === "gameover") {
    drawGameOver();
  }
  requestAnimationFrame(gameLoop);
}
gameLoop();