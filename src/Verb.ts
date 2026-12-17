import { Point, Size } from "./components";

export class Verb {
  public isActive = false;

  constructor(
    public name: string,
    public position: Point,
    public size: Size,
  ) {}

  render(ctx: CanvasRenderingContext2D): void {
    const { x, y } = this.position;
    const { w, h } = this.size;
    ctx.strokeStyle = this.color;
    ctx.font = "Courier-New";
    ctx.strokeText(this.name, x + 2, y + h / 2);
  }

  get color(): string {
    return this.isActive ? "rgb(76, 167, 48)" : "green";
  }

  contains(x: number, y: number): boolean {
    return (
      x >= this.position.x &&
      y >= this.position.y &&
      x < this.position.x + this.size.w &&
      y < this.position.y + this.size.h
    );
  }
}
