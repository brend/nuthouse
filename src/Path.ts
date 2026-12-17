import type { Point, PixelsPerSecond } from "./components";

export class Path {
  private readonly points: Point[];
  public position: Point;
  private nextWaypointIndex = 1;

  constructor(
    public speed: PixelsPerSecond,
    start: Point,
    next: Point,
    ...points: Point[]
  ) {
    if (speed <= 0) {
      throw new Error("argument error: speed must be greater than zero");
    }
    this.points = [start, next, ...points];
    this.position = start;
  }

  get isComplete(): boolean {
    return this.nextWaypointIndex >= this.points.length;
  }

  public advance(dt: number): void {
    if (this.isComplete) {
      return;
    }

    let travelBudget = this.speed * dt;

    while (!this.isComplete) {
      const p0 = this.position;
      const p1 = this.points[this.nextWaypointIndex];
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const distance = Math.hypot(dx, dy);

      if (distance > travelBudget) {
        const moveDistance = travelBudget / distance;
        this.position = {
          x: p0.x + moveDistance * dx,
          y: p0.y + moveDistance * dy,
        };
        return;
      }

      this.position = p1;
      this.nextWaypointIndex += 1;
      travelBudget -= distance;
    }
  }
}
