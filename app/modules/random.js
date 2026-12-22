/**
 * Small random helper shared by board generation.
 */

export function randomRange(max, min = 0) {
  return Math.floor(Math.random() * (max - min + 1) + min);
}
