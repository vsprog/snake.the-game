/**
 * Score module: score display, speed scaling and adaptive ant difficulty.
 */

import { GAME_CONFIG, ANT_CONFIG } from '../config.js';

export default class Score {
  constructor(game) {
    this._game = game;
  }

  /**
   * Update the score display.
   */
  update() {
    const elem = document.querySelector('#score');
    if (elem) elem.innerText = this._game._score;
  }

  /**
   * Called once per collected apple (on score change, not every tick).
   */
  onAppleCollected() {
    this._boostAntVision();
    this._speedUp();
  }

  /**
   * Called once per death.
   * Every N deaths the ant's vision is reduced to make the game easier.
   */
  onPlayerDied(deathCount) {
    if (deathCount % ANT_CONFIG.deathsPerDifficultyStep !== 0) return;

    this._setVisibleRatio(this._game._ant.visibleRatio - 1);
  }

  _boostAntVision() {
    const score = this._game._score;

    if (
      score > 0 &&
      score < ANT_CONFIG.visionBoostMaxScore &&
      score % ANT_CONFIG.scorePerVisionBoost === 0
    ) {
      this._setVisibleRatio(this._game._ant.visibleRatio + ANT_CONFIG.visionBoost);
    }
  }

  _setVisibleRatio(value) {
    const ant = this._game._ant;
    ant.visibleRatio = Math.min(
      ANT_CONFIG.maxVisibleRatio,
      Math.max(ANT_CONFIG.minVisibleRatio, value)
    );
  }

  _speedUp() {
    const game = this._game;

    if (game._score > 0 && game._score < GAME_CONFIG.speedUpMaxScore && game._score % 2 === 0) {
      game._time = GAME_CONFIG.tickMs - game._score * GAME_CONFIG.speedUpStepMs;
      game._gameLoop.restart();
    }
  }
}
