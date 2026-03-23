# Snake

Minimal classic Snake built with plain HTML, CSS, and JavaScript.

## Run

From `/Users/huixuanhuang/AI/snake-classic`, start a simple static server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

## Manual verification

- Start the game with arrow keys or `WASD`.
- Confirm the snake moves one cell per tick and cannot reverse directly into itself.
- Eat food and confirm the score increments and the snake grows by one segment.
- Confirm food never appears on top of the snake.
- Hit a wall or the snake body and confirm game over appears.
- Press `Space` to pause and resume.
- Press `Restart` or `Enter` after game over to start a new round.
