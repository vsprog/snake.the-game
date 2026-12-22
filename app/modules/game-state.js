/**
 * Game state module: initialisation/reset, death detection, lives and game over.
 */

import Snake from '../components/snake.js';
import Ant from '../components/ant.js';
import { GAME_CONFIG } from '../config.js';

export default class GameState {
  constructor(game) {
    this._game = game;
    this._deathCount = 0;
  }

  /**
   * Start or restart a full round: reset lives, recreate entities,
   * clear the field, place a new apple and walls, reset bonus schedule.
   */
  reset() {
    const game = this._game;

    game._lives = GAME_CONFIG.lives;
    this._deathCount = 0;

    game._snake = this._createSnake();
    game._ant = this._createAnt();
    this._clearFreezeTimer();
    game._rendering.resetEntities();

    this._clearField();
    game._boardGenerator.placeApple();
    game._drawWall();
    game._bonusManager.reset();
    game._scoreModule.update();
  }

  /**
   * Death check only (no side effects).
   */
  isDead() {
    const game = this._game;
    const head = game._board.getCell(game._snake.coordY, game._snake.coordX);

    if (!head) return true;
    if (head.snake > 0 || head.wall === 1) return true;

    const antCell = game._board.getCell(game._ant.coordY, game._ant.coordX);
    return Boolean(antCell && antCell.snake > 0);
  }

  /**
   * Handle collision: lose a life and respawn, or end the round at 0 lives.
   */
  handleDeath() {
    const game = this._game;

    this._deathCount++;
    game._scoreModule.onPlayerDied(this._deathCount);

    game._lives--;

    if (game._lives > 0) {
      this._respawn();
      game._scoreModule.updateLives();
      return;
    }

    game.endRound();
  }

  /**
   * Respawn entities after losing a life, keeping score, walls and bonuses.
   */
  _respawn() {
    const game = this._game;
    const board = game._board;
    const centerX = Math.floor(board.width / 2);
    const centerY = Math.floor(board.height / 2);

    // Remove old snake and ant markers.
    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        const cell = board.getCell(y, x);
        cell.snake = 0;
        cell.ant = 0;
      }
    }

    // Make sure the spawn cell is usable.
    const center = board.getCell(centerY, centerX);
    if (center.wall) center.wall = 0;
    if (center.apple) center.apple = 0;
    if (center.bonus) center.bonus = null;

    game._snake = this._createSnake();
    game._ant = this._createAnt();
    this._clearFreezeTimer();
    game._rendering.resetEntities();
  }

  /**
   * Spawn the ant with the difficulty preset's starting vision radius.
   */
  _createAnt() {
    const ant = new Ant(0, 0);

    ant.visibleRatio = this._game._antVisibleRatio;

    return ant;
  }

  _createSnake() {
    const board = this._game._board;

    return new Snake(
      Math.floor(board.width / 2),
      Math.floor(board.height / 2),
      GAME_CONFIG.startLength,
      'Up'
    );
  }

  _clearFreezeTimer() {
    const game = this._game;

    clearTimeout(game._freezeAntTimer);
    game._freezeAntTimer = null;
  }

  _clearField() {
    const board = this._game._board;

    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        const cell = board.getCell(y, x);
        cell.snake = 0;
        cell.apple = 0;
        cell.ant = 0;
        cell.bonus = null;
      }
    }
  }
}
