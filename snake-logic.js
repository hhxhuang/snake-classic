export const GRID_SIZE = 16;
export const INITIAL_DIRECTION = "right";

const DIRECTION_VECTORS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE_DIRECTIONS = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function createInitialState(gridSize = GRID_SIZE) {
  const start = Math.floor(gridSize / 2);
  const snake = [
    { x: start, y: start },
    { x: start - 1, y: start },
    { x: start - 2, y: start },
  ];

  return {
    gridSize,
    snake,
    direction: INITIAL_DIRECTION,
    pendingDirection: INITIAL_DIRECTION,
    food: createFoodPosition(gridSize, snake),
    score: 0,
    gameOver: false,
    started: false,
    paused: false,
  };
}

export function getNextDirection(currentDirection, requestedDirection) {
  if (!requestedDirection) {
    return currentDirection;
  }

  return OPPOSITE_DIRECTIONS[currentDirection] === requestedDirection
    ? currentDirection
    : requestedDirection;
}

export function updateDirection(state, requestedDirection) {
  if (state.gameOver) {
    return state;
  }

  return {
    ...state,
    pendingDirection: getNextDirection(state.direction, requestedDirection),
  };
}

export function togglePause(state) {
  if (!state.started || state.gameOver) {
    return state;
  }

  return {
    ...state,
    paused: !state.paused,
  };
}

export function stepGame(state) {
  if (state.gameOver || state.paused) {
    return state;
  }

  const direction = getNextDirection(state.direction, state.pendingDirection);
  const vector = DIRECTION_VECTORS[direction];
  const head = state.snake[0];
  const nextHead = { x: head.x + vector.x, y: head.y + vector.y };
  const willEat = positionsEqual(nextHead, state.food);
  const nextSnake = [nextHead, ...state.snake];

  if (!willEat) {
    nextSnake.pop();
  }

  const hitWall =
    nextHead.x < 0 ||
    nextHead.y < 0 ||
    nextHead.x >= state.gridSize ||
    nextHead.y >= state.gridSize;

  const body = nextSnake.slice(1);
  const hitSelf = body.some((segment) => positionsEqual(segment, nextHead));

  if (hitWall || hitSelf) {
    return {
      ...state,
      direction,
      pendingDirection: direction,
      gameOver: true,
      started: true,
    };
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    pendingDirection: direction,
    food: willEat ? createFoodPosition(state.gridSize, nextSnake) : state.food,
    score: willEat ? state.score + 1 : state.score,
    started: true,
  };
}

export function createFoodPosition(gridSize, snake, random = Math.random) {
  const occupied = new Set(snake.map(toKey));
  const openCells = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const key = toKey({ x, y });
      if (!occupied.has(key)) {
        openCells.push({ x, y });
      }
    }
  }

  if (openCells.length === 0) {
    return null;
  }

  const index = Math.floor(random() * openCells.length);
  return openCells[index];
}

export function positionsEqual(a, b) {
  return Boolean(a && b) && a.x === b.x && a.y === b.y;
}

function toKey(position) {
  return `${position.x},${position.y}`;
}
