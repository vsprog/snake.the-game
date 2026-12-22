/**
 * Patrol state: move around the perimeter until the snake is near or the ant freezes.
 */
import State from './state.js';

export default class PatrolState extends State {
  update(ant) {
    if (ant.isFrozen) {
      ant.changeState('freeze');
      return;
    }

    if (ant.isSnakeNear) {
      ant.changeState('hunt');
      return;
    }

    const coords = ant.nextPatrolCoords();

    if (coords) {
      ant.move(coords[0], coords[1], false);
    }
  }
}
