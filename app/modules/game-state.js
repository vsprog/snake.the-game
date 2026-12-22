/**
 * Game state module: initialisation/reset, death detection and game over.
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
   * Start or restart a round: recreate entities, clear the field,
   * place a new apple and walls.
   */
  reset() {
    const game = this._game;

    game._snake = new Snake(
      Math.floor(game._board.width / 2),
      Math.floor(game._board.height / 2),
      GAME_CONFIG.startLength,
      'Up'
    );
    game._ant = new Ant(0, 0);

    clearTimeout(game._freezeAntTimer);
    game._freezeAntTimer = null;

    this._clearField();
    game._boardGenerator.placeApple();
    game._drawWall();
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
   * Apply death side effects and end the round.
   */
  handleDeath() {
    const game = this._game;

    this._deathCount++;
    game._scoreModule.onPlayerDied(this._deathCount);

    game.toggleGame('death');
    game._score = 0;
    game._snake = null;
  }

  _clearField() {
    const board = this._game._board;

    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        const cell = board.getCell(y, x);
        cell.snake = 0;
        cell.apple = 0;
        cell.ant = 0;
      }
    }
  }
}
