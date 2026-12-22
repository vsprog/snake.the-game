/**
 * Central game configuration.
 * All tunable numbers live here instead of being scattered as magic values.
 */

export const GAME_CONFIG = {
  tickMs: 200,
  lives: 3,
  startLength: 5,
  speedUpMaxScore: 20,
  speedUpStepMs: 5,
  desktopBoard: { width: 70, height: 45 },
  touchBoard: { width: 30, height: 60 },
};

export const ANT_CONFIG = {
  visibleRatio: 15,
  minVisibleRatio: 5,
  maxVisibleRatio: 20,
  deathsPerDifficultyStep: 5,
  scorePerVisionBoost: 5,
  visionBoost: 2,
  visionBoostMaxScore: 20,
};

export const WALL_CONFIG = {
  defaultFrequency: 2,
  minCount: 2,
  maxCount: 8,
  minLength: 3,
  maxLength: 20,
};

/**
 * Bonuses spawn on a pseudo-random schedule (random delay after the previous
 * one disappears), stay on the board for a limited random lifetime, and
 * despawn if not collected — the standard "timed pickup" pattern.
 */
export const BONUS_CONFIG = {
  types: {
    golden: {
      minDelayMs: 6000,
      maxDelayMs: 15000,
      minLifetimeMs: 5000,
      maxLifetimeMs: 9000,
      points: 5,
    },
    snowflake: {
      minDelayMs: 8000,
      maxDelayMs: 18000,
      minLifetimeMs: 4000,
      maxLifetimeMs: 8000,
      freezeMs: 4000,
    },
  },
};
