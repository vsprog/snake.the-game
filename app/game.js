import Board from './components/board.js';
import '../node_modules/hammerjs/hammer.js';

import { GAME_CONFIG, WALL_CONFIG, BONUS_CONFIG } from './config.js';
import Rendering from './modules/rendering.js';
import Input from './modules/input.js';
import Score from './modules/score.js';
import GameLoop from './modules/game-loop.js';
import GameState from './modules/game-state.js';
import BoardGenerator from './modules/board-generator.js';
import BonusManager from './modules/bonus-manager.js';

/**
 * Game orchestrator: owns the shared state (board, entities, score, tick time)
 * and wires the modules together.
 */
export default class Game {
  constructor() {
    this._board = this._createBoard();
    this._time = GAME_CONFIG.tickMs;
    this._score = 0;
    this._lives = GAME_CONFIG.lives;
    this._threadIds = [];
    this._isStopped = false;
    this._freezeAntTimer = null;

    this._rendering = new Rendering(this);
    this._input = new Input(this);
    this._scoreModule = new Score(this);
    this._gameLoop = new GameLoop(this);
    this._boardGenerator = new BoardGenerator(this._board);
    this._bonusManager = new BonusManager(this);
    this._gameState = new GameState(this);

    this._rendering.renderBoard();
    this._gameState.reset();
    this._input.initEventListeners();
    this._startThreads();
  }

  _createBoard() {
    const ua = navigator.userAgent;
    const hasTouchScreen =
      /\b(BlackBerry|webOS|iPhone|IEMobile)\b/i.test(ua) ||
      /\b(Android|Windows Phone|iPad|iPod)\b/i.test(ua);

    const { width, height } = hasTouchScreen ? GAME_CONFIG.touchBoard : GAME_CONFIG.desktopBoard;

    return new Board(width, height);
  }

  /**
   * Change snake direction, ignoring 180° reversals.
   */
  setDirection(direction) {
    if (!this._snake) return;

    const opposite = { Up: 'Down', Down: 'Up', Left: 'Right', Right: 'Left' };

    if (this._snake.direction !== opposite[direction]) {
      this._snake.direction = direction;
    }
  }

  _startThreads() {
    this._gameLoop.start();
  }

  _stopThreads() {
    this._gameLoop.stop();
  }

  _collectApple() {
    const head = this._board.getCell(this._snake.coordY, this._snake.coordX);

    if (!head || head.apple !== 1) return;

    head.apple = 0;
    this._snake.length++;
    this._addScore(1);

    this._boardGenerator.placeApple();
    this._drawWall();
  }

  _collectBonus() {
    const head = this._board.getCell(this._snake.coordY, this._snake.coordX);

    if (!head || !head.bonus) return;

    const type = head.bonus;

    if (this._bonusManager.collect(type)) {
      this._applyBonus(type);
    }
  }

  _applyBonus(type) {
    if (type === 'golden') {
      this._snake.length++;
      this._addScore(BONUS_CONFIG.types.golden.points);
      this._drawWall();
    } else if (type === 'snowflake') {
      this._freezeAnt(BONUS_CONFIG.types.snowflake.freezeMs);
    }
  }

  _addScore(points) {
    const previousScore = this._score;

    this._score += points;
    this._scoreModule.onScoreIncreased(previousScore, points);
  }

  /**
   * Freeze the ant for a fixed duration. Restarting the timer on repeated
   * snowflakes is safer than toggling a boolean that could get stuck.
   */
  _freezeAnt(durationMs) {
    const ant = this._ant;

    ant.isFrozen = true;
    clearTimeout(this._freezeAntTimer);
    this._freezeAntTimer = setTimeout(() => {
      ant.isFrozen = false;
    }, durationMs);
  }

  /**
   * Redraw walls only on configured score multiples.
   */
  _drawWall() {
    if (this._score % this._getFrequency() !== 0) return;

    this._boardGenerator.redrawWalls();
  }

  _getFrequency() {
    const input = document.querySelector('.frequency-input');
    const value = Number(input && input.value);

    return value > 0 ? value : WALL_CONFIG.defaultFrequency;
  }

  _updateScore() {
    this._scoreModule.update();
  }

  _renderField(snakeSegments = []) {
    this._rendering.renderField(snakeSegments);
  }

  /**
   * Single entry point for pause/resume/game-over.
   * Toggles the stopped flag and shows/hides the matching overlay.
   */
  toggleGame(reason = 'pause') {
    this._isStopped = !this._isStopped;

    const banner = document.querySelector(`.container__layer_${reason}`);
    const banners = document.querySelectorAll('.container__layer');

    if (!this._snake) {
      this._gameState.reset();
      console.clear();
    }

    if (reason === 'death') {
      this._time = GAME_CONFIG.tickMs;
    }

    if (this._isStopped) {
      if (banner) banner.classList.remove('hidden');
      this._stopThreads();
    } else {
      this._startThreads();
      banners.forEach(b => b.classList.add('hidden'));
    }
  }
}
