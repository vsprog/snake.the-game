/**
 * Input module: keyboard, menu controls, overlay clicks and swipe handling.
 */

export default class Input {
  constructor(game) {
    this._game = game;
    this._hammer = null;
  }

  initEventListeners() {
    window.addEventListener('keyup', this._onKeyUp.bind(this));

    document.querySelectorAll('.difficulty-btn').forEach(button =>
      button.addEventListener('click', () =>
        this._game.selectDifficulty(button.dataset.difficulty)
      )
    );

    const startButton = document.querySelector('.menu__start');
    if (startButton) {
      startButton.addEventListener('click', () => this._game.startGame());
    }

    const pauseLayer = document.querySelector('.container__layer_pause');
    if (pauseLayer) {
      pauseLayer.addEventListener('click', event => {
        if (event.target.closest('.layer__menu-btn')) return;
        this._game.togglePause();
      });
    }

    const pauseMenuButton = document.querySelector('.layer__menu-btn');
    if (pauseMenuButton) {
      pauseMenuButton.addEventListener('click', event => {
        event.stopPropagation();
        this._game.returnToMenu();
      });
    }

    const deathLayer = document.querySelector('.container__layer_death');
    if (deathLayer) {
      deathLayer.addEventListener('click', () => this._game.returnToMenu());
    }

    this.bindSwipe();
  }

  _onKeyUp(event) {
    if (event.key === 'Escape') {
      if (this._game._state === 'dead') {
        this._game.returnToMenu();
      } else if (this._game._state === 'running' || this._game._state === 'paused') {
        this._game.togglePause();
      }

      event.preventDefault();
      return;
    }

    if (event.key === 'Enter' && this._game._state === 'menu') {
      this._game.startGame();
      event.preventDefault();
      return;
    }

    if (this._game._state !== 'running') return;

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
