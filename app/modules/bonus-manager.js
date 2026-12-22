/**
 * Bonus manager: timed spawn/despawn of collectible bonuses.
 *
 * Uses game time accumulated from game ticks (not wall-clock timers), so
 * bonuses naturally pause when the game is paused or stopped.
 */

import { BONUS_CONFIG } from '../config.js';
import { randomRange } from './random.js';

export default class BonusManager {
  constructor(game) {
    this._game = game;
    this._clock = 0;
    this._slots = {};
  }

  /**
   * Clear all bonuses and schedule the first spawn for each bonus type.
   */
  reset() {
    this._clearAll();
    this._clock = 0;
    this._slots = {};

    for (const type of Object.keys(BONUS_CONFIG.types)) {
      const cfg = BONUS_CONFIG.types[type];
      this._slots[type] = {
        cell: null,
        spawnAt: randomRange(cfg.maxDelayMs, cfg.minDelayMs),
        expiresAt: 0,
      };
    }
  }

  /**
   * Advance the bonus clock by one game tick.
   * Call once per game tick, while the game is running.
   */
  update() {
    this._clock += this._game._time;

    for (const [type, cfg] of Object.entries(BONUS_CONFIG.types)) {
      const slot = this._slots[type];
      if (!slot) continue;

      if (slot.cell) {
        if (this._clock >= slot.expiresAt) {
          this._despawn(type);
        }
      } else if (this._clock >= slot.spawnAt) {
        this._spawn(type, cfg);
      }
    }
  }

  /**
   * Remove a bonus from its cell and schedule the next spawn.
   * @returns {boolean} true if the bonus was actually present
   */
  collect(type) {
    const slot = this._slots[type];
    if (!slot || !slot.cell) return false;

    slot.cell.bonus = null;
    slot.cell = null;
    this._scheduleNext(type);

    return true;
  }

  _spawn(type, cfg) {
    const slot = this._slots[type];
    const cell = this._game._boardGenerator.placeBonus(type);

    if (!cell) {
      // Board is full — try again later.
      this._scheduleNext(type);
      return;
    }

    slot.cell = cell;
    slot.expiresAt = this._clock + randomRange(cfg.maxLifetimeMs, cfg.minLifetimeMs);
  }

  _despawn(type) {
    const slot = this._slots[type];

    if (slot.cell) {
      slot.cell.bonus = null;
    }

    slot.cell = null;
    slot.expiresAt = 0;
    this._scheduleNext(type);
  }

  _scheduleNext(type) {
    const cfg = BONUS_CONFIG.types[type];
    const slot = this._slots[type];

    slot.spawnAt = this._clock + randomRange(cfg.maxDelayMs, cfg.minDelayMs);
  }

  _clearAll() {
    for (const slot of Object.values(this._slots)) {
      if (slot.cell) slot.cell.bonus = null;
    }
  }
}
