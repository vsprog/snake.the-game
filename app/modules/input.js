/**
 * Input module: keyboard and swipe handling.
 */

export default class Input {
  constructor(game) {
    this._game = game;
    this._hammer = null;
  }

  initEventListeners() {
    window.addEventListener('keyup', this._onKeyUp.bind(this));

    document.querySelectorAll('.container__layer').forEach(layer =>
      layer.addEventListener('touchend', () => this._game.toggleGame('pause'))
    );

    document.querySelector('h1').addEventListener('touchend', () => this._game.toggleGame('pause'));

    this.bindSwipe();
  }

  _onKeyUp(event) {
    switch (event.key) {
      case 'ArrowUp':
        this._game.setDirection('Up');
        break;
      case 'ArrowDown':
        this._game.setDirection('Down');
        break;
      case 'ArrowLeft':
        this._game.setDirection('Left');
        break;
      case 'ArrowRight':
        this._game.setDirection('Right');
        break;
      case 'Escape':
        this._game.toggleGame('pause');
        break;
      default:
        return;
    }

    event.preventDefault();
  }

  /**
   * Bind Hammer.js swipe handling once.
   * Binding once avoids the duplicate-instance bug that occurred when swipes
   * were re-bound after every resume.
   */
  bindSwipe() {
    if (this._hammer) return;

    const container = document.querySelector('.container');
    this._hammer = new Hammer(container);
    this._hammer.get('swipe').set({ direction: Hammer.DIRECTION_ALL });

    this._hammer.on('swipeleft', () => this._game.setDirection('Left'));
    this._hammer.on('swiperight', () => this._game.setDirection('Right'));
    this._hammer.on('swipeup', () => this._game.setDirection('Up'));
    this._hammer.on('swipedown', () => this._game.setDirection('Down'));
  }
}
