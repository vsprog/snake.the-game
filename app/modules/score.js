/**
 * Score module: HUD (score, lives), speed scaling and adaptive ant difficulty.
 */

import { GAME_CONFIG, ANT_CONFIG } from '../config.js';

export default class Score {
  constructor(game) {
    this._game = game;
  }

  /**
   * Update score and lives HUD elements.
   */
  update() {
    const scoreElem = document.querySelector('#score');
    if (scoreElem) scoreElem.innerText = this._game._score;

    this.updateLives();
  }

  updateLives() {
    const livesElem = document.querySelector('#lives');
    if (livesElem) {
      livesElem.innerText = '♥'.repeat(Math.max(0, this._game._lives));
    }
  }

  /**
   * Called when the score grows (regular apple or golden apple).
   * Applies every difficulty threshold crossed, so multi-point bonuses
   * cannot skip a threshold.
   */
  onScoreIncreased(previousScore, points) {
    this._boostAntVision(previousScore, previousScore + points);
    this._speedUp();
  }

  /**
   * Called once per lost life.
   * Every N deaths the ant's vision is reduced to make the game easier.
   */
  onPlayerDied(deathCount) {
    if (deathCount % ANT_CONFIG.deathsPerDifficultyStep !== 0) return;

    this._setVisibleRatio(this._game._ant.visibleRatio - 1);
  }

  _boostAntVision(previousScore, newScore) {
    let boost = 0;

    for (let score = previousScore + 1; score <= newScore; score++) {
      if (
        score % ANT_CONFIG.scorePerVisionBoost === 0 &&
        score < ANT_CONFIG.visionBoostMaxScore
      ) {
        boost += ANT_CONFIG.visionBoost;
      }
    }

    if (boost > 0) {
      this._setVisibleRatio(this._game._ant.visibleRatio + boost);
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
    const cappedScore = Math.min(game._score, GAME_CONFIG.speedUpMaxScore);
    const desiredTime = GAME_CONFIG.tickMs - cappedScore * GAME_CONFIG.speedUpStepMs;

    if (desiredTime !== game._time) {
      game._time = desiredTime;
      game._gameLoop.restart();
    }
  }
}
