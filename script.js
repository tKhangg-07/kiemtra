// 8 biểu tượng cho 8 cặp thẻ (16 thẻ)
const SYMBOLS = ["🐶", "🐱", "🐼", "🦊", "🐸", "🦁", "🍎", "🍓"];

const boardEl = document.getElementById("board");
const movesCountEl = document.getElementById("movesCount");
const restartBtn = document.getElementById("restartBtn");
const winModal = document.getElementById("winModal");
const finalMovesEl = document.getElementById("finalMoves");
const playAgainBtn = document.getElementById("playAgainBtn");

let flippedCards = [];     // Lưu tối đa 2 thẻ đang mở trong lượt hiện tại
let matchedCount = 0;      // Đếm số cặp thẻ đã khớp (tối đa 8)
let moves = 0;             // Tổng số lượt lật
let isBoardLocked = false; // Khóa tương tác tạm thời trong lúc chờ 1 giây lật úp thẻ sai
let flipBackTimeout = null;

// Thuật toán xáo trộn Fisher-Yates chuẩn
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function updateMoves(newMoves) {
  moves = newMoves;
  movesCountEl.textContent = moves;
}

function handleCardClick(cardEl) {
  if (
    isBoardLocked ||
    cardEl.classList.contains("flipped") ||
    cardEl.classList.contains("matched") ||
    flippedCards.includes(cardEl)
  ) {
    return;
  }

  cardEl.classList.add("flipped");
  flippedCards.push(cardEl);

  if (flippedCards.length === 2) {
    updateMoves(moves + 1);
    checkForMatch();
  }
}

function checkForMatch() {
  const [firstCard, secondCard] = flippedCards;
  const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;

  if (isMatch) {
    firstCard.classList.add("matched");
    secondCard.classList.add("matched");
    flippedCards = [];
    matchedCount += 1;

    if (matchedCount === SYMBOLS.length) {
      setTimeout(() => {
        finalMovesEl.textContent = moves;
        winModal.classList.add("open");
      }, 400);
    }
  } else {
    isBoardLocked = true;
    flipBackTimeout = setTimeout(() => {
      firstCard.classList.remove("flipped");
      secondCard.classList.remove("flipped");
      flippedCards = [];
      isBoardLocked = false;
      flipBackTimeout = null;
    }, 1000);
  }
}

function initGame() {
  if (flipBackTimeout !== null) {
    clearTimeout(flipBackTimeout);
    flipBackTimeout = null;
  }

  flippedCards = [];
  matchedCount = 0;
  isBoardLocked = false;
  updateMoves(0);
  winModal.classList.remove("open");

  const deck = shuffleArray([...SYMBOLS, ...SYMBOLS]);
  const fragment = document.createDocumentFragment();
  boardEl.innerHTML = "";

  deck.forEach((symbol, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "card";
    card.dataset.symbol = symbol;
    card.setAttribute("aria-label", `Thẻ số ${index + 1}`);

    const inner = document.createElement("div");
    inner.className = "card-inner";

    const backFace = document.createElement("div");
    backFace.className = "card-face card-back";
    backFace.textContent = "?";

    const frontFace = document.createElement("div");
    frontFace.className = "card-face card-front";
    frontFace.textContent = symbol;

    inner.append(backFace, frontFace);
    card.appendChild(inner);

    card.addEventListener("click", () => handleCardClick(card));
    fragment.appendChild(card);
  });

  boardEl.appendChild(fragment);
}

restartBtn.addEventListener("click", initGame);
playAgainBtn.addEventListener("click", initGame);

initGame();