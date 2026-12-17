import { Engine, World } from "@waldrumpus/orb";
import { GameScene } from "./GameScene";

const width = 320;
const height = 180;
const zoom = 3;
const world = new World();
const scene = new GameScene(width, height, world);
const engine = new Engine(width, height, scene, document.title, zoom);

engine.start();
