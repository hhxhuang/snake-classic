import {
  GRID_SIZE,
  createInitialState,
  stepGame,
  togglePause,
  updateDirection,
} from "./snake-logic.js";

const TICK_MS = 140;
const STORAGE_KEY = "snake-best-score";
const DIRECTION_KEYS = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  W: "up",
  s: "down",
  S: "down",
  a: "left",
  A: "left",
  d: "right",
  D: "right",
};

const board = document.querySelector("#game-board");
const scoreValue = document.querySelector("#score");
const bestScoreValue = document.querySelector("#best-score");
const statusValue = document.querySelector("#status");
const restartButton = document.querySelector("#restart-button");
const controlButtons = document.querySelectorAll(".control-button");

const cells = [];
let state = createInitialState();
let bestScore = readBestScore();

renderBoard();
render();
window.setInterval(tick, TICK_MS);

document.addEventListener("keydown", handleKeydown);
restartButton.addEventListener("click", restartGame);
controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;
    const direction = button.dataset.direction;

    if (action === "pause") {
      state = togglePause(state);
      render();
      return;
    }

    if (direction) {
      setDirection(direction);
    }
  });
});

function renderBoard() {
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < GRID_SIZE * GRID_SIZE; index += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cells.push(cell);
    fragment.appendChild(cell);
  }

  board.appendChild(fragment);
}

function handleKeydown(event) {
  const direction = DIRECTION_KEYS[event.key];

  if (direction) {
    event.preventDefault();
    setDirection(direction);
    return;
  }

  if (event.code === "Space") {
    event.preventDefault();
    state = togglePause(state);
    render();
    return;
  }

  if (event.key === "Enter" && state.gameOver) {
    restartGame();
  }
}

function setDirection(direction) {
  if (state.gameOver) {
    restartGame();
  }

  state = updateDirection(state, direction);
  render();
}

function tick() {
  state = stepGame(state);

  if (state.score > bestScore) {
    bestScore = state.score;
    window.localStorage.setItem(STORAGE_KEY, String(bestScore));
  }

  render();
}

function restartGame() {
  state = createInitialState();
  render();
}

function render() {
  const snakeMap = new Map(
    state.snake.map((segment, index) => [`${segment.x},${segment.y}`, index])
  );
  const foodKey = state.food ? `${state.food.x},${state.food.y}` : null;

  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const cell = cells[y * GRID_SIZE + x];
      const key = `${x},${y}`;
      cell.className = "cell";

      if (snakeMap.has(key)) {
        cell.classList.add("cell--snake");
        if (snakeMap.get(key) === 0) {
          cell.classList.add("cell--head");
        }
      } else if (foodKey === key) {
        cell.classList.add("cell--food");
      }
    }
  }

  scoreValue.textContent = String(state.score);
  bestScoreValue.textContent = String(bestScore);
  statusValue.textContent = getStatusText();
}

function getStatusText() {
  if (state.gameOver) {
    return "Game over. Press Restart or hit Enter to play again.";
  }

  if (state.paused) {
    return "Paused. Press Space or Pause to continue.";
  }

  if (!state.started) {
    return "Press any arrow key or WASD to start.";
  }

  return "Eat food, avoid walls, and don't run into yourself.";
}

function readBestScore() {
  const value = window.localStorage.getItem(STORAGE_KEY);
  const parsed = Number.parseInt(value ?? "0", 10);
  return Number.isNaN(parsed) ? 0 : parsed;
}
