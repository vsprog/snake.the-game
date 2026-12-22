/**
 * Leaderboard module: persists the best scores in localStorage and renders
 * them into the main-menu table.
 */

import { LEADERBOARD_CONFIG, DIFFICULTIES, DEFAULT_DIFFICULTY } from '../config.js';

export default class Leaderboard {
  constructor() {
    this._entries = this._load();
  }

  get entries() {
    return this._entries;
  }

  best() {
    return this._entries.length ? this._entries[0].score : 0;
  }

  /**
   * Add a finished round, keep the table sorted and capped.
   * @param {{score:number, difficulty:string}} result
   */
  add({ score, difficulty }) {
    if (!Number.isFinite(score) || score <= 0) return this._entries;

    this._entries.push({
      score,
      difficulty: DIFFICULTIES[difficulty] ? difficulty : DEFAULT_DIFFICULTY,
      date: Date.now(),
    });

    this._entries.sort((a, b) => b.score - a.score);
    this._entries = this._entries.slice(0, LEADERBOARD_CONFIG.maxEntries);
    this._save();

    return this._entries;
  }

  /**
   * Render the table body, the empty-state hint and the best score in the HUD.
   */
  render() {
    const body = document.querySelector('#leaderboard-body');
    const empty = document.querySelector('.leaderboard__empty');

    if (body) {
      body.innerHTML = '';

      this._entries.forEach((entry, index) => {
        const row = document.createElement('tr');
        const difficulty = DIFFICULTIES[entry.difficulty];

        [
          index + 1,
          entry.score,
          difficulty ? difficulty.label : entry.difficulty,
          this._formatDate(entry.date),
        ].forEach(value => {
          const cell = document.createElement('td');
          cell.textContent = value;
          row.appendChild(cell);
        });

        body.appendChild(row);
      });
    }

    if (empty) empty.classList.toggle('hidden', this._entries.length > 0);

    const best = document.querySelector('#best');
    if (best) best.innerText = `Best: ${this.best()}`;
  }

  _formatDate(timestamp) {
    const date = new Date(timestamp);

    return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString('en-US');
  }

  _load() {
    try {
      const raw = localStorage.getItem(LEADERBOARD_CONFIG.storageKey);
      const parsed = raw ? JSON.parse(raw) : [];

      if (!Array.isArray(parsed)) return [];

      return parsed
        .filter(entry => entry && Number.isFinite(entry.score))
        .map(entry => ({
          score: entry.score,
          difficulty: DIFFICULTIES[entry.difficulty] ? entry.difficulty : DEFAULT_DIFFICULTY,
          date: Number.isFinite(entry.date) ? entry.date : Date.now(),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, LEADERBOARD_CONFIG.maxEntries);
    } catch (error) {
      return [];
    }
  }

  _save() {
    try {
      localStorage.setItem(
        LEADERBOARD_CONFIG.storageKey,
        JSON.stringify(this._entries)
      );
    } catch (error) {
      // Storage can be unavailable (private mode, file://) — keep in memory.
    }
  }
}
