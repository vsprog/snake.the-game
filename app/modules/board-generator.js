/**
 * Board generator: apple placement and wall generation.
 * Pure board mutations, no DOM and no game state.
 */

import { WALL_CONFIG } from '../config.js';
import { randomRange } from './random.js';

export default class BoardGenerator {
  constructor(board) {
    this._board = board;
  }

  /**
   * Place one apple on a free cell.
   */
  placeApple() {
    const cell = this._findFreeCell(c =>
      !c.snake && !c.ant && !c.wall && !c.apple && !c.bonus
    );

    if (cell) cell.apple = 1;
  }

  /**
   * Place a bonus of the given type on a free cell.
   * @param {string} type - 'golden' | 'snowflake'
   * @returns {Cell|null} The cell the bonus was placed on
   */
  placeBonus(type) {
    const cell = this._findFreeCell(c =>
      !c.snake && !c.ant && !c.wall && !c.apple && !c.bonus
    );

    if (!cell) return null;

    cell.bonus = type;
    return cell;
  }

  /**
   * Pick a random free cell matching predicate, with a linear-scan fallback
   * for nearly full boards.
   */
  _findFreeCell(predicate) {
    const board = this._board;

    for (let attempt = 0; attempt < board.width * board.height; attempt++) {
      const x = randomRange(board.width - 1);
      const y = randomRange(board.height - 1);
      const cell = board.getCell(y, x);

      if (cell && predicate(cell)) return cell;
    }

    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        const cell = board.getCell(y, x);
        if (cell && predicate(cell)) return cell;
      }
    }

    return null;
  }

  /**
   * Clear walls and generate a fresh random set.
   */
  redrawWalls() {
    this._clearWalls();

    let currentWall = 0;
    const wallCount = randomRange(WALL_CONFIG.maxCount, WALL_CONFIG.minCount);

    while (currentWall < wallCount) {
      if (!this._tryPlaceWall()) {
        // Give up after a bounded number of failed attempts to avoid an endless loop.
        currentWall++;
        continue;
      }
      currentWall++;
    }
  }

  _clearWalls() {
    for (let y = 0; y < this._board.height; y++) {
      for (let x = 0; x < this._board.width; x++) {
        this._board.getCell(y, x).wall = 0;
      }
    }
  }

  _tryPlaceWall() {
    const board = this._board;
    const wallX = randomRange(board.width - 1);
    const wallY = randomRange(board.height - 1);
    const wallLength = randomRange(WALL_CONFIG.maxLength, WALL_CONFIG.minLength);
    const direction = randomRange(4);

    let getCoord = (n) => [wallY, wallX + n];

    switch (direction) {
      case 1:
        getCoord = (n) => [wallY + n, wallX];
        break;
      case 2:
        getCoord = (n) => [wallY, wallX - n];
        break;
      case 3:
        getCoord = (n) => [wallY - n, wallX];
        break;
    }

    for (let i = 0; i < wallLength; i++) {
      const [y, x] = getCoord(i);
      const cell = board.getCell(y, x);

      if (!this._isFreeForWall(cell, y, x)) {
        return false;
      }
    }

    for (let i = 0; i < wallLength; i++) {
      const [y, x] = getCoord(i);
      board.getCell(y, x).wall = 1;
    }

    return true;
  }

  _isFreeForWall(cell, y, x) {
    const board = this._board;

    if (!cell) return false;
    if (cell.wall || cell.snake || cell.ant || cell.apple) return false;
    if (y === 0 || y === board.height - 1) return false;
    if (x === 0 || x === board.width - 1) return false;

    return true;
  }
}
