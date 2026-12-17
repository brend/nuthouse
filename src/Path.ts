import type { Point, PixelsPerSecond } from "./components";

const SAMPLE_COUNT = 32;
const EASE_DURATION_FACTOR = 1.25;

function pointOnCurve(start: Point, control: Point, end: Point, t: number): Point {
  const before = 1 - t;
  return {
    x: before * before * start.x + 2 * before * t * control.x + t * t * end.x,
    y: before * before * start.y + 2 * before * t * control.y + t * t * end.y,
  };
}

export class Path {
  private readonly start: Point;
  private readonly control: Point;
  private readonly end: Point;
  private readonly samples: number[] = [0];
  private readonly length: number;
  private readonly duration: number;
  private elapsed = 0;
  public position: Point;

  constructor(speed: PixelsPerSecond, start: Point, control: Point, end: Point) {
    if (!Number.isFinite(speed) || speed <= 0) {
      throw new Error("argument error: speed must be greater than zero");
    }

    this.start = { ...start };
    this.control = { ...control };
    this.end = { ...end };
    this.position = { ...start };

    let previous = this.start;
    let length = 0;
    for (let i = 1; i <= SAMPLE_COUNT; i++) {
      const current = pointOnCurve(this.start, this.control, this.end, i / SAMPLE_COUNT);
      length += Math.hypot(current.x - previous.x, current.y - previous.y);
      this.samples.push(length);
      previous = current;
    }
    this.length = length;
    this.duration = (length / speed) * EASE_DURATION_FACTOR;
  }

  get isComplete(): boolean {
    return this.elapsed >= this.duration;
  }

  advance(dt: number): void {
    if (this.isComplete || dt <= 0) {
      return;
    }

    this.elapsed = Math.min(this.duration, this.elapsed + dt);
    if (this.isComplete) {
      this.position = this.end;
      return;
    }

    const progress = this.elapsed / this.duration;
    const easedProgress = progress * progress * (3 - 2 * progress);
    const distance = this.length * easedProgress;

    // Map distance back to the curve parameter so the bend adds no speed changes.
    let sample = 1;
    while (sample < SAMPLE_COUNT && this.samples[sample] < distance) {
      sample++;
    }
    const segmentLength = this.samples[sample] - this.samples[sample - 1];
    const fraction = segmentLength === 0
      ? 0
      : (distance - this.samples[sample - 1]) / segmentLength;
    const t = (sample - 1 + fraction) / SAMPLE_COUNT;
    this.position = pointOnCurve(this.start, this.control, this.end, t);
  }
}
