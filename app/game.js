import Board from './components/board.js';
import '../node_modules/hammerjs/hammer.js';

import { GAME_CONFIG, DIFFICULTIES, DEFAULT_DIFFICULTY, BONUS_CONFIG } from './config.js';
import Rendering from './modules/rendering.js';
import Input from './modules/input.js';
import Score from './modules/score.js';
import GameLoop from './modules/game-loop.js';
import GameState from './modules/game-state.js';
import BoardGenerator from './modules/board-generator.js';
import BonusManager from './modules/bonus-manager.js';
import Leaderboard from './modules/leaderboard.js';

/**
 * Game orchestrator: owns the shared state (board, entities, score, lives,
 * tick time, difficulty, round state) and wires the modules together.
 *
 * Round states: 'menu' | 'running' | 'paused' | 'dead'.
 */
export default class Game {
  constructor() {
    this._board = this._createBoard();
    this._time = GAME_CONFIG.tickMs;
    this._score = 0;
    this._lives = GAME_CONFIG.lives;
    this._threadIds = [];
    this._state = 'menu';
    this._difficulty = DEFAULT_DIFFICULTY;
    this._freezeAntTimer = null;

    this._applyDifficulty(DEFAULT_DIFFICULTY);

    this._rendering = new Rendering(this);
    this._leaderboard = new Leaderboard();
    this._input = new Input(this);
    this._scoreModule = new Score(this);
    this._gameLoop = new GameLoop(this);
    this._boardGenerator = new BoardGenerator(this._board);
    this._bonusManager = new BonusManager(this);
    this._gameState = new GameState(this);

    this._rendering.renderBoard();
    this._gameState.reset();
    this._rendering.renderField([]);
    this._input.initEventListeners();
    this._leaderboard.render();
    this._renderDifficultySelection();
    this._setState('menu');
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
   * Pick a difficulty preset. Applied when a round starts (and immediately
   * for the ant's starting vision, which is read on spawn).
   */
  selectDifficulty(key) {
    if (!DIFFICULTIES[key]) return;

    this._difficulty = key;
    this._applyDifficulty(key);
    this._renderDifficultySelection();
  }

  _applyDifficulty(key) {
    const preset = DIFFICULTIES[key] || DIFFICULTIES[DEFAULT_DIFFICULTY];

    this._wallFrequency = preset.wallFrequency;
    this._antSpeedFactor = preset.antSpeedFactor;
    this._antVisibleRatio = preset.antVisibleRatio;
  }

  /**
   * Start a fresh round from the main menu.
   */
  startGame() {
    this._stopThreads();

    this._score = 0;
    this._lives = GAME_CONFIG.lives;
    this._time = GAME_CONFIG.tickMs;

    this._gameState.reset();
    this._rendering.renderField([]);
    this._setState('running');
    this._startThreads();
  }

  /**
   * Pause/resume an active round.
   */
  togglePause() {
    if (this._state === 'running') {
      this._stopThreads();
      this._setState('paused');
    } else if (this._state === 'paused') {
      this._setState('running');
      this._startThreads();
    }
  }

  /**
   * Finish the round: save the result to the leaderboard and show the
   * game-over layer.
   */
  endRound() {
    this._stopThreads();

    this._leaderboard.add({ score: this._score, difficulty: this._difficulty });
    this._leaderboard.render();

    const finalScore = document.querySelector('.layer__score');
    if (finalScore) finalScore.innerText = `Score: ${this._score}`;

    this._score = 0;
    this._snake = null;
    this._rendering.resetEntities();
    this._scoreModule.update();
    this._setState('dead');
  }

  /**
   * Leave the game-over layer and return to the main menu.
   */
  returnToMenu() {
    this._stopThreads();

    this._score = 0;
    this._gameState.reset();
    this._rendering.renderField([]);
    this._leaderboard.render();
    this._setState('menu');
  }

  _setState(state) {
    this._state = state;

    this._toggleElement('.container__menu', state === 'menu');
    this._toggleElement('.container__layer_pause', state === 'paused');
    this._toggleElement('.container__layer_death', state === 'dead');
  }

  _toggleElement(selector, visible) {
    const element = document.querySelector(selector);

    if (element) element.classList.toggle('hidden', !visible);
  }

  _renderDifficultySelection() {
    document.querySelectorAll('.difficulty-btn').forEach(button => {
      button.classList.toggle(
        'is-active',
        button.dataset.difficulty === this._difficulty
      );
    });
  }

  /**
   * Change snake direction, ignoring 180° reversals.
   */
  setDirection(direction) {
    if (this._state !== 'running' || !this._snake) return;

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
   * Redraw walls only on configured score multiples. A frequency of 0
   * removes walls instead.
   */
  _drawWall() {
    if (this._wallFrequency <= 0) {
      this._boardGenerator.clearWalls();
      return;
    }

    if (this._score % this._wallFrequency !== 0) return;

    this._boardGenerator.redrawWalls();
  }

  _updateScore() {
    this._scoreModule.update();
  }

  _renderField(snakeSegments = []) {
    this._rendering.renderField(snakeSegments);
  }
}
