import Lee from "./lee.js";
import { ANT_CONFIG } from "../config.js";
import StateMachine from "../ai/state-machine.js";
import PatrolState from "../ai/patrol-state.js";
import HuntState from "../ai/hunt-state.js";
import FreezeState from "../ai/freeze-state.js";

export default class Ant {
    constructor(coordX, coordY) {
        this.coordX = coordX;
        this.coordY = coordY;
        this.prevX = coordX;
        this.prevY = coordY;
        this._gameField = null;
        this.isRunning = false;
        this.isFrozen = false;
        this.isSnakeNear = false;
        this.visibleRatio = ANT_CONFIG.visibleRatio;
        this.dim = 0;

        this._initBrains();
    }

    /**
     * Update isSnakeNear by scanning the square of radius visibleRatio around the ant.
     * Runs once per AI tick, after the ant has moved.
     */
    sense(board) {
        const ratio = this.visibleRatio;

        for (let y = this.coordY - ratio; y < this.coordY + ratio; y++) {
            for (let x = this.coordX - ratio; x < this.coordX + ratio; x++) {
                const cell = board.getCell(y, x);
                if (cell && cell.snake > 0) {
                    this.isSnakeNear = true;
                    return;
                }
            }
        }

        this.isSnakeNear = false;
    }

    move(y, x, isReflectable) {
        this.prevX = this.coordX;
        this.prevY = this.coordY;
        let newX = isReflectable ? this._reflectCoordinates(x, this.prevX) : x;
        let newY = isReflectable ? this._reflectCoordinates(y, this.prevY) : y;

        this.coordX = newX;
        this.coordY = newY;
    }

    updateState(board) {
        this._gameField = board;
        this._stateMachine.update();
    }

    /**
     * Switch the active AI state by name ('patrol' | 'hunt' | 'freeze').
     */
    changeState(name) {
        const state = this._states[name];
        if (state) {
            this._stateMachine.change(state);
        }
    }

    /**
     * Coordinates for the next patrol step (around the perimeter).
     */
    nextPatrolCoords() {
        return this._moveCounterclockwise();
    }

    /**
     * Coordinates for the next hunt step (shortest path to the snake).
     */
    nextHuntCoords() {
        const snakeCoords = this._getFullSnakeCoords();
        if (!snakeCoords.length) return null;

        const target = this._findMinDistanceToCellInCoordsArray(snakeCoords);
        return this._findTheWay(target);
    }

    _initBrains() {
        this._leftHemisphere = new Lee([]);
        this._states = {
            patrol: new PatrolState(),
            hunt: new HuntState(),
            freeze: new FreezeState(),
        };
        this._stateMachine = new StateMachine(this);
        this._stateMachine.change(this._states.patrol);
    }

    _reflectCoordinates(a, b) {
        return a === b ? b : a === (b - 1) ? (b + 1) : (b - 1);
    }

    _findTheWay(distCoords) {
        if (!distCoords) return null;

        this._leftHemisphere.matrix = this._convertGameFieldToMatrix();
        const path = this._leftHemisphere.pathFinder(
            this.coordY,
            this.coordX,
            distCoords[0],
            distCoords[1]
        );

        return path && path.length ? path[0] : null;
    }

    _convertGameFieldToMatrix() {
        return this._gameField.pasture.map(row => row.map(c => (c.wall ? -1 : 0)));
    }

    _findMinDistanceToCellInCoordsArray(coords) {
        let distCoords = coords.reduce((acc, curr) => {
            let dist = this._heuristic(curr[0], curr[1], this.coordX, this.coordY);
            acc[dist] = curr;
            return acc;
        }, {});
        let minDist = Math.min(...Object.keys(distCoords));

        return distCoords[minDist];
    }

    _heuristic(x1, y1, x2, y2) {
        return Math.abs(x1 - x2) + Math.abs(y1 - y2);
    }

    _moveCounterclockwise() {
        let row = this.coordY;
        let col = this.coordX;

        let matrix = this._convertGameFieldToMatrix();

        while (this.coordY === row && this.coordX === col) {
            switch (this.dim) {
                case 0:
                    if ((matrix[row + 1] && matrix[row + 1][col] !== 0) || ++row === this._gameField.height - 1)
                        ++this.dim;
                    break;
                case 1:
                    if ((matrix[row] && matrix[row][col + 1] !== 0) || ++col === this._gameField.width - 1)
                        ++this.dim;
                    break;
                case 2:
                    if ((matrix[row - 1] && matrix[row - 1][col] !== 0) || --row === 0)
                        ++this.dim;
                    break;
                case 3:
                    if ((matrix[row] && matrix[row][col - 1] !== 0) || --col === 0)
                        this.dim = 0;
                    break;
            }
        }

        return [row, col];
    }

    _getFullSnakeCoords() {
        let result = [];
        this._gameField.pasture.forEach((row, j) => {
            row.forEach((c, i) => {
                if (c.snake > 0) {
                    result.push([j, i]);
                }
            });
        });

        return result;
    }
}
