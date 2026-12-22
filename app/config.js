/**
 * Central game configuration.
 * All tunable numbers live here instead of being scattered as magic values.
 */

export const GAME_CONFIG = {
  tickMs: 200,
  freezeMs: 2000,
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
