/**
 * Freeze state: the ant does not move while frozen, then returns to the
 * appropriate state once the freeze wears off.
 */
import State from './state.js';

export default class FreezeState extends State {
  update(ant) {
    if (ant.isFrozen) return;

    ant.changeState(ant.isSnakeNear ? 'hunt' : 'patrol');
  }
}
