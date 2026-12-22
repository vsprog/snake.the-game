export default class Cell {
  constructor() {
    this.element = null;
    this.snake = 0;
    this.apple = 0;
    this.ant = 0;
    this.wall = 0;
    this.bonus = null; // null | 'golden' | 'snowflake'
  }
}