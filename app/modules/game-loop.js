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

    this._game._threadIds = [
      setInterval(() => this._gameTick(), this._game._time),
      setInterval(() => this._aiTick(), this._game._time),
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
    game._updateScore();
    this._syncSnake();
    game._renderField();
  }

  _aiTick() {
    const game = this._game;

    this._syncAnt();
    game._ant.updateState(game._board);
    game._ant.sense(game._board);
  }

  _syncSnake() {
    const game = this._game;
    const head = game._board.getCell(game._snake.coordY, game._snake.coordX);

    if (head) head.snake = game._snake.length;
  }

  _syncAnt() {
    const game = this._game;
    const antCell = game._board.getCell(game._ant.coordY, game._ant.coordX);
    const prevCell = game._board.getCell(game._ant.prevY, game._ant.prevX);

    if (prevCell) prevCell.ant = 0;
    if (antCell) antCell.ant = 1;
  }
}
