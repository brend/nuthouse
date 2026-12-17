import { Entity, Sprite, type Scene, type World } from "@waldrumpus/orb";
import { PixelsPerSecond, Point, Position } from "./components";
import { Path } from "./Path";

const WALK_SPEED: PixelsPerSecond = 64;
const FLOOR_Y = 123;
const BOY_WIDTH = 46;
const BOY_HEIGHT = 132;
const BOY_FOOT_X = BOY_WIDTH / 2;
const INITIAL_FOOT = { x: 63, y: 151 };
const MAX_CURVE_BEND = 24;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export class GameScene implements Scene {
  private readonly boy: Entity;
  private facingLeft = false;

  constructor(
    private readonly width: number,
    private readonly height: number,
    private readonly world: World,
  ) {
    world.create(new Sprite("assets/room.png"), new Position());
    world.create(new Sprite("assets/plant.png"), new Position(260, 50));
    this.boy = world.create(
      new Sprite("assets/boy.png", 3),
      new Position(INITIAL_FOOT.x, INITIAL_FOOT.y),
    );
  }

  update(dt: number): void {
    this.updateWalk(dt);
    this.updateAnimations(dt);
  }

  updateWalk(dt: number): void {
    const path = this.world.get(this.boy, Path);
    if (!path) {
      return;
    }
    path.advance(dt);
    if (path.isComplete) {
      this.clearPath();
      const sprite = this.world.get(this.boy, Sprite);
      if (sprite) {
        sprite.frame = 0;
      }
    }
    this.setBoyPosition(path.position);
  }

  updateAnimations(dt: number): void {
    if (this.isWalking) {
      const sprite = this.world.get(this.boy, Sprite);
      sprite?.update(dt);
    }
  }

  setBoyPosition(newPosition: Point): void {
    const p = this.world.get(this.boy, Position);
    if (p) {
      p.x = newPosition.x;
      p.y = newPosition.y;
    }
  }

  get isWalking(): boolean {
    return this.world.get(this.boy, Path) !== undefined;
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.world.each([Sprite, Position], (entity, s, p) => {
      if (entity === this.boy) {
        s.render(ctx, p.x - BOY_FOOT_X, p.y - BOY_HEIGHT, {
          flipX: this.facingLeft,
        });
      } else {
        s.render(ctx, p.x, p.y);
      }
    });
  }

  onPointerDown(x: number, y: number): void {
    if (y < FLOOR_Y) {
      return;
    }
    this.walkTo(x, y);
  }

  clearPath(): void {
    const path = this.world.get(this.boy, Path);
    if (path) {
      this.world.remove(this.boy, path);
    }
  }

  walkTo(x: number, y: number): void {
    this.clearPath();
    const start = this.world.get(this.boy, Position)!;
    const minX = BOY_FOOT_X;
    const maxX = this.width - (BOY_WIDTH - BOY_FOOT_X);
    const end = {
      x: clamp(x, minX, maxX),
      y: clamp(y, FLOOR_Y, this.height),
    };
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    if (dx !== 0) {
      this.facingLeft = dx < 0;
    }
    const distance = Math.hypot(dx, dy);
    const middle = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
    let control = middle;

    if (distance > 0) {
      // Bend perpendicular to the route; keeping the control point on the floor
      // keeps the entire quadratic curve there too.
      const bend = Math.min(MAX_CURVE_BEND, distance * 0.25);
      const offsetX = (-dy / distance) * bend;
      const offsetY = (dx / distance) * bend;
      const candidates = [1, -1].map((side) => ({
        x: clamp(middle.x + side * offsetX, minX, maxX),
        y: clamp(middle.y + side * offsetY, FLOOR_Y, this.height),
      }));
      const bendSquared = (point: Point) =>
        (point.x - middle.x) ** 2 + (point.y - middle.y) ** 2;
      const bendDifference =
        bendSquared(candidates[0]) - bendSquared(candidates[1]);
      if (Math.abs(bendDifference) < 1e-6) {
        control =
          candidates[0].y >= candidates[1].y ? candidates[0] : candidates[1];
      } else {
        control = bendDifference > 0 ? candidates[0] : candidates[1];
      }
    }

    this.world.add(this.boy, new Path(WALK_SPEED, start, control, end));
  }
}
