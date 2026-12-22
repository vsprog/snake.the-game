/**
 * Rendering module: DOM board cells plus an absolutely positioned entity
 * layer. Entities (snake segments, ant) are moved with CSS transform
 * transitions whose duration matches one game tick, giving smooth
 * interpolation between grid steps.
 */

import Cell from '../components/cell.js';

export default class Rendering {
  constructor(game) {
    this._game = game;
    this._overlay = null;
    this._cellSize = 13;
    this._snakeSprites = [];
    this._antSprite = null;
    this._lastSegments = [];
  }

  /**
   * Create the board DOM, append cells to the container and add the
   * overlay that holds animated entities. Called once on startup.
   */
  renderBoard() {
    const boardElement = document.querySelector('.container__board');

    this._game._board.fillBoard(() => this._createCell());
    this._game._board.pasture.forEach(row =>
      row.forEach(cell => boardElement.appendChild(cell.element))
    );

    this._overlay = document.createElement('div');
    this._overlay.className = 'entity-layer';
    boardElement.appendChild(this._overlay);
  }

  /**
   * Remove all entity sprites so the next render creates them fresh
   * (used on spawn/respawn to avoid a long slide across the board).
   */
  resetEntities() {
    this._snakeSprites = [];
    this._antSprite = null;

    if (this._overlay) {
      this._overlay.innerHTML = '';
    }
  }

  /**
   * Render base cell state (walls, apples, bonuses, field) and update
   * animated entity sprites.
   * @param {Array<{x:number,y:number}>} [snakeSegments] Head-to-tail cells
   */
  renderField(snakeSegments = []) {
    const { _board: board } = this._game;

    this._lastSegments = snakeSegments;
    this._cellSize = this._measureCellSize();

    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        const cell = board.getCell(y, x);

        if (cell.wall === 1) {
          cell.element.className = this._classMap('wall');
        } else if (cell.apple === 1) {
          cell.element.className = this._classMap('apple');
        } else if (cell.bonus) {
          cell.element.className = this._classMap(`bonus_${cell.bonus}`);
        } else {
          cell.element.className = this._classMap('field');
        }
      }
    }

    this._renderEntities(snakeSegments);
  }

  /**
   * Re-render the base layer while keeping the current entity sprites
   * (used when changing settings mid-game, e.g. wall frequency).
   */
  refreshBase() {
    this.renderField(this._lastSegments);
  }

  _renderEntities(snakeSegments) {
    if (!this._overlay) return;

    const game = this._game;
    const size = this._cellSize;

    this._overlay.style.setProperty('--cell-size', `${size}px`);
    this._overlay.style.setProperty('--entity-duration', `${game._time}ms`);

    // Snake: one sprite per segment, matched by head-to-tail index.
    while (this._snakeSprites.length > snakeSegments.length) {
      this._snakeSprites.pop().remove();
    }

    snakeSegments.forEach((segment, index) => {
      if (index >= this._snakeSprites.length) {
        this._snakeSprites.push(
          this._createSprite('entity_snake', segment.x, segment.y)
        );
        return;
      }

      this._moveSprite(this._snakeSprites[index], segment.x, segment.y);
    });

    // Ant: a single sprite.
    const ant = game._ant;

    if (ant) {
      if (!this._antSprite) {
        this._antSprite = this._createSprite('entity_ant', ant.coordX, ant.coordY);
      } else {
        this._moveSprite(this._antSprite, ant.coordX, ant.coordY);
      }

      this._antSprite.classList.toggle('frozen', ant.isFrozen);
    }
  }

  _createSprite(className, x, y) {
    const sprite = document.createElement('div');

    sprite.className = `entity ${className}`;
    sprite.style.transform = this._translate(x, y);
    sprite._gridPos = { x, y };

    this._overlay.appendChild(sprite);
    return sprite;
  }

  _moveSprite(sprite, x, y) {
    const position = sprite._gridPos;

    // Teleport/wrap: snap instead of sliding across the whole board.
    if (position && (Math.abs(position.x - x) > 1 || Math.abs(position.y - y) > 1)) {
      sprite.style.transition = 'none';
      sprite.style.transform = this._translate(x, y);
      void sprite.offsetWidth;
      sprite.style.transition = '';
    } else {
      sprite.style.transform = this._translate(x, y);
    }

    sprite._gridPos = { x, y };
  }

  _translate(x, y) {
    return `translate(${x * this._cellSize}px, ${y * this._cellSize}px)`;
  }

  _measureCellSize() {
    const cell = document.querySelector('.container__board .cell');
    return (cell && cell.offsetWidth) || 13;
  }

  _createCell() {
    const cell = new Cell();
    cell.element = document.createElement('div');
    cell.element.className = 'cell';
    return cell;
  }

  _classMap(key) {
    const map = {
      wall: 'cell cell_wall',
      apple: 'cell cell_apple',
      bonus_golden: 'cell cell_bonus_golden',
      bonus_snowflake: 'cell cell_bonus_snowflake',
      field: 'cell cell_field',
    };

    return map[key];
  }
}
