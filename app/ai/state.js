/**
 * Base class for ant AI states (State Pattern).
 * Subclasses override update() and optionally enter()/exit().
 */
export default class State {
  enter(/* ant */) {}

  update(/* ant */) {}

  exit(/* ant */) {}
}
