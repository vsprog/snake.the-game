/**
 * State machine context for the ant AI (State Pattern).
 * Owns the current state and delegates enter/update/exit calls to it.
 */
export default class StateMachine {
  constructor(context) {
    this._context = context;
    this._current = null;
  }

  get current() {
    return this._current;
  }

  change(state) {
    if (!state || state === this._current) return;

    if (this._current) {
      this._current.exit(this._context);
    }

    this._current = state;
    this._current.enter(this._context);
  }

  update() {
    if (this._current) {
      this._current.update(this._context);
    }
  }
}
