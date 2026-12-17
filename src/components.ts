export interface Point {
  x: number;
  y: number;
}

export type PixelsPerSecond = number;

export class Position implements Point {
  constructor(
    public x = 0,
    public y = 0,
  ) {}
}
