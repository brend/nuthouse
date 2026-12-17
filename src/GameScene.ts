import { Entity, Sprite, type Scene, type World } from "@waldrumpus/orb";
import { PixelsPerSecond, Point, Position } from "./components";
import { Path } from "./Path";

const WALK_SPEED: PixelsPerSecond = 64;

export class GameScene implements Scene {
  private elapsed = 0;
  private readonly boy: Entity;

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
  ) {
    world.create(new Sprite("assets/room.png"), new Position());
    this.boy = world.create(new Sprite("assets/boy.png"), new Position());
  }

  update(dt: number): void {
    this.elapsed += dt;

    this.updateWalk(dt);
  }

  updateWalk(dt: number): void {
    const path = this.world.get(this.boy, Path);
    if (!path) {
      return;
    }
    path.advance(dt);
    if (path.isComplete) {
      this.clearPath();
    }
    this.setBoyPosition(path.position);
  }

  setBoyPosition(newPosition: Point): void {
    const p = this.world.get(this.boy, Position);
    if (p) {
      p.x = newPosition.x;
      p.y = newPosition.y;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.world.each([Sprite, Position], (_, s, p) => {
      s.render(ctx, p.x, p.y);
    });
  }

  onPointerDown(x: number, y: number): void {
    this.walkTo(x, y);
  }

  clearPath(): void {
    this.world.remove(this.boy, Path);
  }

  walkTo(x: number, y: number): void {
    this.clearPath();
    const start = this.world.get(this.boy, Position)!;
    const end = { x, y };
    this.world.add(this.boy, new Path(WALK_SPEED, start, end));
  }
}
