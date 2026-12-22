/**
 * Game loop module: owns the two intervals (game tick and AI tick)
 * and keeps board cells in sync with the entities.
 */

export default class GameLoop {
  constructor(game) {
    this._game = game;
  }

  start() {
    this.stop();

    const antInterval = this._game._time * this._game._antSpeedFactor;

    this._game._threadIds = [
      setInterval(() => this._gameTick(), this._game._time),
      setInterval(() => this._aiTick(), antInterval),
    ];
  }

  restart() {
    this.start();
  }

  stop() {
    this._game._threadIds.forEach(id => clearInterval(id));
    this._game._threadIds = [];
  }

  _gameTick() {
    const game = this._game;

    game._snake.move();
    game._board.boundlessBoard(game._snake);

    if (game._gameState.isDead()) {
      game._gameState.handleDeath();
      return;
    }

    game._collectApple();
    game._collectBonus();
    game._updateScore();
    const snakeSegments = this._syncSnake();
    game._bonusManager.update();
    game._renderField(snakeSegments);
  }

  _aiTick() {
    const game = this._game;

    this._syncAnt();
    game._ant.updateState(game._board);
    game._ant.sense(game._board);
  }

  /**
   * Mark the snake head, collect head-to-tail segments for rendering and
   * advance the trail countdown (kept out of rendering so rendering is
   * side-effect free).
   */
  _syncSnake() {
    const game = this._game;
    const board = game._board;
    const head = board.getCell(game._snake.coordY, game._snake.coordX);

    if (head) head.snake = game._snake.length;

    const cells = [];

    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        const cell = board.getCell(y, x);
        if (cell.snake > 0) cells.push({ x, y, value: cell.snake });
      }
    }

    cells.sort((a, b) => b.value - a.value);

    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        const cell = board.getCell(y, x);
        if (cell.snake > 0) cell.snake--;
      }
    }

    return cells.map(({ x, y }) => ({ x, y }));
  }

  _syncAnt() {
    const game = this._game;
    const antCell = game._board.getCell(game._ant.coordY, game._ant.coordX);
    const prevCell = game._board.getCell(game._ant.prevY, game._ant.prevX);

    if (prevCell) prevCell.ant = 0;
    if (antCell) antCell.ant = 1;
  }
}
