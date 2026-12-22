/**
 * Hunt state: chase the snake with Lee pathfinding until it escapes or the ant freezes.
 */
import State from './state.js';

export default class HuntState extends State {
  update(ant) {
    if (ant.isFrozen) {
      ant.changeState('freeze');
      return;
    }

    if (!ant.isSnakeNear) {
      ant.changeState('patrol');
      return;
    }

    const coords = ant.nextHuntCoords();

    if (coords) {
      ant.move(coords[0], coords[1], false);
    }
  }
}
