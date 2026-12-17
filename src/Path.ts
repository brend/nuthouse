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
    let p0 = this.position;
    let p1 = this.points[this.nextWaypointIndex];
    let dx = p1.x - p0.x;
    let dy = p1.y - p0.y;
    let d = Math.hypot(dx, dy);

    while (d <= travelBudget) {
      this.position = p1;
      this.nextWaypointIndex += 1;
      travelBudget -= d;

      if (this.isComplete) {
        return;
      }

      p0 = this.points[this.nextWaypointIndex - 1];
      p1 = this.points[this.nextWaypointIndex];
      dx = p1.x - p0.x;
      dy = p1.y - p0.y;
      d = Math.hypot(dx, dy);
    }

    if (travelBudget > 0) {
      const moveDistance = travelBudget / d;
      this.position = {
        x: p0.x + moveDistance * dx,
        y: p0.y + moveDistance * dy,
      };
    }
  }
}
