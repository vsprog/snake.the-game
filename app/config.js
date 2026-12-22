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
  minCount: 2,
  maxCount: 8,
  minLength: 3,
  maxLength: 20,
};

/**
 * Difficulty presets: wall redraw frequency, ant tick multiplier
 * (1 = same speed as the snake, >1 = slower) and initial ant vision radius.
 */
export const DIFFICULTIES = {
  easy: {
    label: 'Легко',
    wallFrequency: 10,
    antSpeedFactor: 1.5,
    antVisibleRatio: 10,
  },
  normal: {
    label: 'Нормально',
    wallFrequency: 5,
    antSpeedFactor: 1,
    antVisibleRatio: 15,
  },
  hardcore: {
    label: 'Хардкор',
    wallFrequency: 2,
    antSpeedFactor: 0.65,
    antVisibleRatio: 20,
  },
};

export const DEFAULT_DIFFICULTY = 'normal';

export const LEADERBOARD_CONFIG = {
  storageKey: 'snake.the-game.leaderboard.v1',
  maxEntries: 10,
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
