// 🔹 Variables del juego
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const box = 20;
const headSize = 35;
const bodySize = 35;
const foodSize = 40;
const eatSound = document.getElementById('eatSound');
const gameOverSound = new Audio('golpe.mp3');
gameOverSound.volume = 1;
const backgroundMusic = new Audio('The Weeknd - Blinding Lights Extended.mp3');
backgroundMusic.loop = true;
backgroundMusic.volume = 0.1;

let snake = [{ x: 8 * box, y: 8 * box }];
let direction = "RIGHT";
let directionQueue = [];
const cols = Math.floor(canvas.width / box);
const rows = Math.floor(canvas.height / box);
let food = { x: Math.floor(Math.random() * cols) * box, y: Math.floor(Math.random() * rows) * box };
let score = 0;
let playerName = "Jugador";
const scoreBoard = document.getElementById('scoreBoard');
let gameInterval;

// Imágenes
const headImg = document.getElementById('snakeHead');
const bodyImg = document.getElementById('snakeBody');
const foodImg = document.getElementById('foodImg');

// 🔹 Funciones Firebase
function saveScoreFirebase() {
  if (!playerName) return;
  firebase.database().ref('scores').push({
    name: playerName,
    score: score
  });
}

function updateRankingFirebase() {
  const rankingList = document.getElementById('rankingList');
  rankingList.innerHTML = '';

  const scoresRef = firebase.database().ref('scores');
  scoresRef.orderByChild('score').limitToLast(10).once('value', snapshot => {
    if (snapshot.exists()) {
      const scoresArray = [];
      snapshot.forEach(childSnapshot => scoresArray.push(childSnapshot.val()));
      scoresArray.sort((a, b) => b.score - a.score);

      scoresArray.forEach(item => {
        const li = document.createElement('li');
        li.textContent = `${item.name}: ${item.score}`;
        rankingList.appendChild(li);
      });
    }
  });
}

// 🔹 Controles
document.addEventListener('keydown', changeDirection);
function changeDirection(event) {
  let lastDirection = directionQueue.length ? directionQueue[directionQueue.length - 1] : direction;
  if (event.key === "ArrowUp" && lastDirection !== "DOWN") directionQueue.push("UP");
  if (event.key === "ArrowDown" && lastDirection !== "UP") directionQueue.push("DOWN");
  if (event.key === "ArrowLeft" && lastDirection !== "RIGHT") directionQueue.push("LEFT");
  if (event.key === "ArrowRight" && lastDirection !== "LEFT") directionQueue.push("RIGHT");
}

// 🔹 Dibujar Snake y comida
function drawSnake() {
  snake.forEach((segment, index) => {
    if (index === 0) {
      ctx.drawImage(headImg, segment.x + (box - headSize)/2, segment.y + (box - headSize)/2, headSize, headSize);
    } else {
      ctx.drawImage(bodyImg, segment.x + (box - bodySize)/2, segment.y + (box - bodySize)/2, bodySize, bodySize);
    }
  });
}

function drawFood() {
  ctx.drawImage(foodImg, food.x + (box - foodSize)/2, food.y + (box - foodSize)/2, foodSize, foodSize);
}

// 🔹 Game over
function gameOver() {
  clearInterval(gameInterval);
  backgroundMusic.pause();
  backgroundMusic.currentTime = 0;

  // Guardar y actualizar ranking
  saveScoreFirebase();
  updateRankingFirebase();

  // Sonido de choque
  gameOverSound.currentTime = 0;
  gameOverSound.play();

  startScreen.style.display = "flex";
}

// 🔹 Reset
function resetGame() {
  snake = [{ x: 8 * box, y: 8 * box }];
  direction = "RIGHT";
  directionQueue = [];
  score = 0;
  food = { x: Math.floor(Math.random() * cols) * box, y: Math.floor(Math.random() * rows) * box };
  scoreBoard.textContent = "Puntuación: " + score;

  backgroundMusic.currentTime = 0;
  backgroundMusic.play();

  gameInterval = setInterval(mainLoop, 100);
}

// 🔹 Main Loop
function mainLoop() {
  if (directionQueue.length > 0) direction = directionQueue.shift();

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawFood();
  drawSnake();

  // Mover snake
  let head = { ...snake[0] };
  if (direction === "RIGHT") head.x += box;
  if (direction === "LEFT") head.x -= box;
  if (direction === "UP") head.y -= box;
  if (direction === "DOWN") head.y += box;

  // Comer comida
  if (head.x === food.x && head.y === food.y) {
    score++;
    scoreBoard.textContent = "Puntuación: " + score;
    eatSound.currentTime = 0;
    eatSound.play();
    food = { x: Math.floor(Math.random() * cols) * box, y: Math.floor(Math.random() * rows) * box };
  } else {
    snake.pop();
  }

  // Colisiones
  if (
    head.x < 0 || head.x >= cols * box ||
    head.y < 0 || head.y >= rows * box ||
    snake.some(seg => seg.x === head.x && seg.y === head.y)
  ) {
    gameOver();
    return;
  }

  snake.unshift(head);
}

// 🔹 Botones
const startScreen = document.getElementById('startScreen');
const startBtn = document.getElementById('startBtn');
const infoBtn = document.getElementById('infoBtn');
const infoScreen = document.getElementById('infoScreen');
const closeInfoBtn = document.getElementById('closeInfoBtn');

startBtn.addEventListener('click', () => {
  const input = document.getElementById('playerName');
  if(input.value.trim() !== "") playerName = input.value.trim();
  startScreen.style.display = "none";
  resetGame();
});

infoBtn.addEventListener('click', () => infoScreen.style.display = "flex");
closeInfoBtn.addEventListener('click', () => infoScreen.style.display = "none");
