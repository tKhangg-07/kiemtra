const gameContainer = document.getElementById("game-container");
const basketEl = document.getElementById("basket");
const appleEl = document.getElementById("apple");
const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const startBtn = document.getElementById("startBtn");
const overlayEl = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayDesc = document.getElementById("overlayDesc");

// Kích thước cố định theo đề bài
const CONTAINER_WIDTH = 500;
const CONTAINER_HEIGHT = 400;
const BASKET_WIDTH = 90;
const BASKET_HEIGHT = 24;
const BASKET_BOTTOM_OFFSET = 10;
const APPLE_SIZE = 36;

// Trạng thái game
let score = 0;
let lives = 3;
let basketX = (CONTAINER_WIDTH - BASKET_WIDTH) / 2;
let appleX = 0;
let appleY = 0;
let fallSpeed = 2.6; // Tốc độ rơi ban đầu (px mỗi frame)
let isRunning = false;
let animationFrameId = null;

// Trạng thái giữ phím để di chuyển mượt
const keysPressed = {
  ArrowLeft: false,
  ArrowRight: false,
};
const BASKET_SPEED = 6.5;

// Sinh vị trí ngẫu nhiên cho quả táo trên đỉnh khung
function resetApple() {
  const maxLeft = CONTAINER_WIDTH - APPLE_SIZE;
  appleX = Math.floor(Math.random() * (maxLeft + 1));
  appleY = -APPLE_SIZE; // Bắt đầu ngay mép trên để rơi xuống tự nhiên
  appleEl.style.left = `${appleX}px`;
  appleEl.style.top = `${appleY}px`;
}

function updateBasketPosition() {
  if (keysPressed.ArrowLeft) {
    basketX -= BASKET_SPEED;
  }
  if (keysPressed.ArrowRight) {
    basketX += BASKET_SPEED;
  }

  // Giới hạn giỏ nằm hoàn toàn trong khung [0, CONTAINER_WIDTH - BASKET_WIDTH]
  if (basketX < 0) basketX = 0;
  if (basketX > CONTAINER_WIDTH - BASKET_WIDTH) {
    basketX = CONTAINER_WIDTH - BASKET_WIDTH;
  }

  basketEl.style.left = `${basketX}px`;
}

function updateHUD() {
  scoreEl.textContent = score;
  livesEl.textContent = lives;
}

// Kiểm tra va chạm hình chữ nhật (AABB Collision Detection) giữa táo và giỏ
function checkCollision() {
  const basketTop = CONTAINER_HEIGHT - BASKET_BOTTOM_OFFSET - BASKET_HEIGHT;
  const basketBottom = CONTAINER_HEIGHT - BASKET_BOTTOM_OFFSET;
  const basketLeft = basketX;
  const basketRight = basketX + BASKET_WIDTH;

  const appleTop = appleY;
  const appleBottom = appleY + APPLE_SIZE;
  const appleLeft = appleX;
  const appleRight = appleX + APPLE_SIZE;

  return (
    appleBottom >= basketTop &&
    appleTop <= basketBottom &&
    appleRight >= basketLeft &&
    appleLeft <= basketRight
  );
}

function endGame() {
  isRunning = false;
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  overlayTitle.textContent = "Game Over!";
  overlayDesc.textContent = `Bạn đạt được ${score} điểm. Nhấn "Chơi lại" để thử sức lần nữa!`;
  overlayEl.classList.add("visible");
  startBtn.textContent = "Chơi lại";
}

// Vòng lặp chính của game
function gameLoop() {
  if (!isRunning) return;

  // 1. Cập nhật vị trí giỏ theo phím mũi tên
  updateBasketPosition();

  // 2. Quả táo rơi tự do theo trục tung (top)
  appleY += fallSpeed;
  appleEl.style.top = `${appleY}px`;

  // 3. Kiểm tra va chạm với giỏ hứng
  if (checkCollision()) {
    score += 1;
    fallSpeed += 0.25; // Tăng nhẹ tốc độ rơi mỗi khi hứng trúng
    updateHUD();
    resetApple();
  }
  // 4. Kiểm tra nếu táo chạm đáy khung mà không hứng được
  else if (appleY + APPLE_SIZE >= CONTAINER_HEIGHT) {
    lives -= 1;
    updateHUD();

    if (lives <= 0) {
      endGame();
      return;
    }

    resetApple();
  }

  animationFrameId = requestAnimationFrame(gameLoop);
}

function startGame() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  // Đặt lại toàn bộ thông số
  score = 0;
  lives = 3;
  fallSpeed = 2.6;
  basketX = (CONTAINER_WIDTH - BASKET_WIDTH) / 2;
  basketEl.style.left = `${basketX}px`;

  updateHUD();
  resetApple();

  overlayEl.classList.remove("visible");
  startBtn.textContent = "Đang chơi...";
  isRunning = true;
  animationFrameId = requestAnimationFrame(gameLoop);
}

// Lắng nghe phím mũi tên Trái / Phải
document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault(); // Chặn cuộn trang ngang
    keysPressed[event.key] = true;
  }
});

document.addEventListener("keyup", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    keysPressed[event.key] = false;
  }
});

startBtn.addEventListener("click", startGame);
