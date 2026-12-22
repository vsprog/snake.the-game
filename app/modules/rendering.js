/**
 * Rendering module: all DOM creation and visual updates.
 */

import Cell from '../components/cell.js';

export default class Rendering {
  constructor(game) {
    this._game = game;
  }

  /**
   * Create the board DOM and append cells to the container.
   * Called once on startup.
   */
  renderBoard() {
    const boardElement = document.querySelector('.container__board');

    this._game._board.fillBoard(() => this._createCell());
    this._game._board.pasture.forEach(row =>
      row.forEach(cell => boardElement.appendChild(cell.element))
    );
  }

  /**
   * Render every cell's state to DOM.
   */
  renderField() {
    const { _board: board } = this._game;

    for (let y = 0; y < board.height; y++) {
      for (let x = 0; x < board.width; x++) {
        const cell = board.getCell(y, x);

        if (cell.snake > 0) {
          cell.element.className = this._classMap('snake');
          cell.snake--;
        } else if (cell.ant === 1) {
          cell.element.className = this._classMap('ant');
          this._toggleAntFreeze(cell.element);
        } else if (cell.wall === 1) {
          cell.element.className = this._classMap('wall');
        } else if (cell.apple === 1) {
          cell.element.className = this._classMap('apple');
        } else if (cell.bonus === 1) {
          cell.element.className = this._classMap('bonus');
        } else {
          cell.element.className = this._classMap('field');
        }
      }
    }
  }

  _createCell() {
    const cell = new Cell();
    cell.element = document.createElement('div');
    cell.element.className = 'cell';
    return cell;
  }

  _classMap(key) {
    const map = {
      snake: 'cell cell_snake',
      ant: 'cell cell_ant',
      wall: 'cell cell_wall',
      apple: 'cell cell_apple',
      bonus: 'cell cell_bonus',
      field: 'cell cell_field',
    };

    return map[key];
  }

  _toggleAntFreeze(cellElement) {
    cellElement.classList.toggle('frozen', this._game._ant.isFrozen);
  }
}
