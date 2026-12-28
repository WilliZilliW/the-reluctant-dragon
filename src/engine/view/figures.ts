import type Phaser from 'phaser';
import { HEAD } from '../core/film';
import {
  type Idles,
  layOut,
  type Move,
  mix,
  mouthsOf,
  type Pose,
  type Puppet,
  poseAt,
  together,
} from '../core/puppet';
import type { Faces } from '../core/types';
import {
  alongAll,
  alongPath,
  around,
  distance,
  type Floor,
  inside,
  lengthOf,
  nearest,
  pathOn,
  reaches,
  type Spot,
  scaleAt,
} from '../core/walk';
import { nearness } from './layers';

/** A puppet with drawings that the screen can show. */
export type DrawnPuppet = Puppet<HTMLCanvasElement | HTMLImageElement>;

/** Somebody or something in the picture that moves. */
export interface Cast {
  id: string;
  /** Which puppet it is. The one with the same name as the figure without this. */
  puppet?: string;
  /** The name that stands before its lines, so that the right mouth moves. */
  name?: string;
  /** Where its feet are. */
  x: number;
  y: number;
  /** Follows from the floor without this. */
  scale?: number;
  faces?: Faces;
  mood?: string;
  /** What it does while nothing happens. `rest` without this. */
  move?: string;
  /** Goes to a new place on foot instead of just being there. */
  walks?: boolean;
  /** Its place in the order from back to front, if it is not that of its feet. */
  foot?: number;
  /** Small movements by chance, instead of those of the puppet. An empty list of moves for none. */
  idles?: Idles;
  /**
   * What it does by itself while the player is free, over and over. It stops for a show, and while the hero comes to
   * talk to it.
   */
  does?: Doing[];
  /** By lot instead of in order. */
  byChance?: boolean;
  /** Goes after somebody, and stays this far away. 170 units at full size without `near`. */
  follows?: { who: string; near?: number };
  /** Others walk around it. Half of its width at full size. */
  solid?: number;
  /** Steps aside when the hero comes that way. */
  yields?: boolean;
}

/** One thing in what somebody does by themselves. */
export type Doing =
  | { wait: number | [shortest: number, longest: number] }
  | { walk: Spot; faces?: Faces }
  | { move: string }
  | { look: Faces }
  /** Said to nobody, in small letters over the head. One of several by lot. */
  | { mutter: string | string[] };

/** Milliseconds in which one position changes softly into another. */
const SOFT = 160;
/** Units in a second for a figure of full size. */
const SPEED = 620;
/** Whoever has so far to go that it would take longer than this many milliseconds hurries. */
const LONG = 1500;
/** Nobody hurries more than this, in units in a second. Across one stage it is just enough for that. */
const HURRY = 1280;
const MOUTH = 110;
/** A voice that is not louder than this has a shut mouth. */
const QUIET = 0.05;
/** How far somebody without a `stride` goes with two steps, and when the feet come down. */
const STRIDE = 250;
const LANDS = [0, 0.5];
/** A turn from one side to the other shows the front for this long, if there is a drawing of it. */
const TURN = 90;
/** Milliseconds in which light changes the colour of somebody. */
const LIGHT = 260;
/** How near somebody who follows stays. */
const NEAR = 170;
const BLINK = 130;

/** How long a mouth moves for a text. */
export const speakingTime = (text: string): number => 300 + 42 * text.length;

/** How somebody moves through the air, or anywhere else where there is no floor. */
export interface Glide {
  ms: number;
  /** What they do on the way: the name of a move. */
  move?: string;
  /** How high they go in the middle, for a jump or a throw. */
  rise?: number;
  /** The size at the end. As before without this. */
  scale?: number;
  faces?: Faces;
  /** From how much of the time has passed to how much of the way has been gone, both 0 to 1. Even without this. */
  pace?: (time: number) => number;
}

interface Walk {
  from: Spot;
  path: Spot[];
  length: number;
  ms: number;
  passed: number;
  faces?: Faces;
  /** Not on foot. */
  glide?: Glide & { fromScale: number };
  done: (arrived: boolean) => void;
}

/** The first of these is behind all the others in the box. Whatever is not among them comes last, because it is not seen. */
export function inOrder<Item>(
  box: { getIndex: (item: Item) => number; moveTo: (item: Item, to: number) => unknown },
  shown: Item[],
): void {
  for (const [place, item] of shown.entries()) if (box.getIndex(item) !== place) box.moveTo(item, place);
}

class Figure {
  readonly box: Phaser.GameObjects.Container;
  cast: Cast;
  at: Spot;
  mood?: string;
  walk?: Walk;
  /** Somebody in the air does not get smaller for being higher up, and stays in front of the same things. */
  hold?: { scale: number; foot: number };
  /** The hero is on the way to talk to it, so it waits. */
  waits = false;
  /** On the way in a still picture: gone here, and not yet there. */
  jumps = false;
  /** How often that has been. */
  jumped = 0;
  /** Where it is in what it does by itself. */
  private doing = -1;
  private pausing = 0;
  private looks: Faces;
  /** The side it is seen from when there is no drawing from the front or from behind. */
  private side: 'left' | 'right';
  private turning = 0;
  /** How far it has walked, so that the feet go on evenly when the goal changes. */
  private trod = 0;
  private untilIdle = 0;
  private lastIdle = '';
  private puppet: DrawnPuppet;
  private seen: DrawnPuppet;
  private tint: [number, number, number] = [255, 255, 255];
  private images = new Map<string, Phaser.GameObjects.Image>();
  private loop: string;
  private loopPassed = 0;
  private gesture?: { move: Move; passed: number };
  private speaking = 0;
  /** How loud its voice is now, if it has one. */
  private level?: () => number;
  private untilBlink = 1500;
  private last: Pose = {};
  private soft?: { from: Pose; passed: number };

  constructor(
    private readonly figures: Figures,
    cast: Cast,
    puppet: DrawnPuppet,
  ) {
    this.box = figures.scene.add.container(cast.x, cast.y);
    this.cast = cast;
    this.puppet = puppet;
    this.seen = puppet;
    this.at = { x: cast.x, y: cast.y };
    this.looks = cast.faces ?? 'right';
    this.side = this.looks === 'left' ? 'left' : 'right';
    this.mood = cast.mood;
    this.loop = cast.move ?? 'rest';
    // Two of a kind must not blink and breathe together.
    const shift = [...cast.id].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 997, 7);
    this.untilBlink += shift * 3;
    // Somebody who sits is already sitting when the curtain goes up.
    const resting = this.moveOf(this.loop);
    this.loopPassed = shift + (resting && !resting.loop ? resting.ms : 0);
    this.untilIdle = this.untilNextIdle();
  }

  get faces(): Faces {
    return this.looks;
  }

  set faces(way: Faces) {
    if (way === this.looks) return;
    const sideways = way === 'left' || way === 'right';
    const across = sideways && (this.looks === 'left' || this.looks === 'right');
    if (across && this.puppet.sides?.front && !this.figures.calm()) this.turning = TURN;
    if (sideways) this.side = way;
    this.looks = way;
  }

  /**
   * Where the face is, in stage units, so that nothing is laid over it. A bucket has none: only what has a part with the name
   * `head` does. From the front and from behind the head may be drawn on the body, and then it is the upper end of it.
   */
  get face(): { x: number; y: number; w: number; h: number } | undefined {
    const head = this.images.get(HEAD);
    if (!this.puppet.parts.some(({ id }) => id === HEAD)) return undefined;
    const apart = head?.visible;
    const all = apart ? [head] : [...this.images.values()].filter(({ visible }) => visible);
    const bounds = all.map((image) => image.getBounds());
    if (bounds.length === 0) return undefined;
    const [left, top] = [Math.min(...bounds.map((b) => b.left)), Math.min(...bounds.map((b) => b.top))];
    const [w, h] = [
      Math.max(...bounds.map((b) => b.right)) - left,
      Math.max(...bounds.map((b) => b.bottom)) - top,
    ];
    // Hair, ears and the room round a drawing are not the face.
    return apart
      ? { x: left + w * 0.2, y: top + h * 0.25, w: w * 0.6, h: h * 0.6 }
      : { x: left + w * 0.3, y: top + h * 0.04, w: w * 0.4, h: h * 0.14 };
  }

  /** Its height now, in stage units. */
  get tall(): number {
    return this.puppet.tall * this.scale;
  }

  get idle(): boolean {
    return !this.walk && !this.gesture && this.speaking <= 0;
  }

  get scale(): number {
    return this.hold?.scale ?? this.cast.scale ?? scaleAt(this.figures.floor, this.at.y);
  }

  /** Its place in the order from back to front. */
  get foot(): number {
    return this.cast.foot ?? this.hold?.foot ?? this.at.y;
  }

  dress(puppet: DrawnPuppet): void {
    this.puppet = puppet;
    this.turnTo(this.fromHere());
  }

  /** The drawings for the way it looks now. */
  private fromHere(): DrawnPuppet {
    const { front, back } = this.puppet.sides ?? {};
    if (this.turning > 0 && front) return front;
    return (this.looks === 'front' ? front : this.looks === 'back' ? back : undefined) ?? this.puppet;
  }

  private turnTo(seen: DrawnPuppet): void {
    this.seen = seen;
    this.box.removeAll(true);
    this.images.clear();
    this.soft = undefined;
  }

  /** Changes what it does all the time. */
  settle(move: string): void {
    this.gesture = undefined;
    if (this.loop === move) return;
    this.soften();
    this.loop = move;
    this.loopPassed = 0;
  }

  /** The time until the hand is there, for a move that has such a moment. */
  touch(name: string): number {
    const move = this.moveOf(name);
    return move ? move.ms * (move.at ?? 1) : 0;
  }

  /** A side may have a move of its own with the same name. */
  private moveOf(name: string): Move | undefined {
    return this.seen.moves[name] ?? this.puppet.moves[name];
  }

  play(name: string): number {
    const move = this.moveOf(name);
    if (!move) {
      console.warn(`No such move: ${name} of ${this.cast.id}`);
      return 0;
    }
    if (move.loop) {
      this.settle(name);
      return 0;
    }
    this.soften();
    this.gesture = { move, passed: 0 };
    return move.ms;
  }

  feel(mood: string | undefined): void {
    if (mood !== undefined && !this.puppet.moods?.[mood])
      console.warn(`No such mood: ${mood} of ${this.cast.id}`);
    if (mood !== this.mood) this.soften();
    this.mood = mood;
  }

  speak(ms: number, level?: () => number): void {
    this.speaking = ms;
    this.level = level;
  }

  step(ms: number, calm: boolean): void {
    this.go(ms);
    this.turning = Math.max(this.turning - ms, 0);
    const seen = this.fromHere();
    if (seen !== this.seen) this.turnTo(seen);
    this.fidget(ms, calm);
    this.enlighten(ms);
    if (this.gesture) {
      this.gesture.passed += ms;
      if (this.gesture.passed >= this.gesture.move.ms && !this.gesture.move.stays) {
        this.soften();
        this.gesture = undefined;
      }
    }
    this.loopPassed += ms;
    this.speaking = Math.max(this.speaking - ms, 0);
    this.untilBlink -= ms;
    if (this.untilBlink < -BLINK) this.untilBlink = 2200 + ((this.loopPassed * 7) % 3100);
    this.pose(calm);
  }

  private untilNextIdle(): number {
    const { every } = this.cast.idles ?? this.puppet.idles ?? { every: [0, 0] };
    return every[0] + Math.random() * (every[1] - every[0]);
  }

  /** Small movements by chance. */
  private fidget(ms: number, calm: boolean): void {
    const { moves } = this.cast.idles ?? this.puppet.idles ?? { moves: [] };
    if (moves.length === 0 || calm || !this.figures.free || !this.idle) return;
    this.untilIdle -= ms;
    if (this.untilIdle > 0) return;
    this.untilIdle = this.untilNextIdle();
    const others = moves.filter((move) => move !== this.lastIdle && this.moveOf(move));
    const pick = others[Math.floor(Math.random() * others.length)] ?? moves[0];
    if (pick === undefined || !this.moveOf(pick)) return;
    this.lastIdle = pick;
    this.play(pick);
  }

  /** The next thing in what it does by itself. */
  busy(ms: number): void {
    const { does = [], byChance } = this.cast;
    if (does.length === 0 || this.waits || !this.figures.free || !this.idle) return;
    this.pausing -= ms;
    if (this.pausing > 0) return;
    this.doing = byChance ? Math.floor(Math.random() * does.length) : (this.doing + 1) % does.length;
    const next = does[this.doing] as Doing;
    // In a still picture nobody moves about without a reason.
    if (this.figures.calm() && ('walk' in next || 'move' in next)) return;
    if ('wait' in next) {
      const [least, most] = typeof next.wait === 'number' ? [next.wait, next.wait] : next.wait;
      this.pausing = least + Math.random() * (most - least);
    } else if ('walk' in next) this.figures.walk(this.cast.id, next.walk, next.faces, this.pace);
    else if ('move' in next) this.play(next.move);
    else if ('look' in next) this.faces = next.look;
    else {
      const { mutter } = next;
      const text = typeof mutter === 'string' ? mutter : mutter[Math.floor(Math.random() * mutter.length)];
      if (text) this.figures.mutter?.(this.cast.id, text);
      // A list of nothing but words must not talk without end.
      this.pausing = speakingTime(text ?? '');
    }
  }

  /** Takes the colour of the light where it stands. */
  private enlighten(ms: number): void {
    const { floor } = this.figures;
    if (floor?.tint === undefined && !floor?.lights && this.tint.every((c) => c === 255)) return;
    const light = floor?.lights?.find(({ area }) => inside(area, this.at))?.tint ?? floor?.tint ?? 0xffffff;
    const part = this.lit ? Math.min(ms / LIGHT, 1) : 1;
    this.lit = true;
    const wanted = [(light >> 16) & 255, (light >> 8) & 255, light & 255];
    this.tint = this.tint.map((c, i) => {
      const want = wanted[i] as number;
      return Math.abs(want - c) < 1 ? want : c + (want - c) * part;
    }) as [number, number, number];
  }

  private lit = false;

  /** The colour of the light on it. */
  get colour(): number {
    const [r, g, b] = this.tint.map(Math.round) as [number, number, number];
    return (r << 16) | (g << 8) | b;
  }

  private go(ms: number): void {
    const { walk } = this;
    if (!walk) return;
    walk.passed += ms;
    const part = walk.ms > 0 ? Math.min(walk.passed / walk.ms, 1) : 1;
    const { glide } = walk;
    const gone = glide?.pace?.(part) ?? part;
    const { x, y, dx, dy } = alongPath(walk.from, walk.path, walk.length * gone);
    if (!glide) {
      const before = this.trod;
      this.trod += Math.hypot(x - this.at.x, y - this.at.y) / this.scale;
      const { stride = STRIDE, lands = LANDS } = this.seen;
      const round = (far: number, land: number) => Math.floor(far / stride - land);
      if (lands.some((land) => round(this.trod, land) > round(before, land)))
        this.figures.trodden?.(this.cast.id);
    }
    this.at = { x, y: y - (glide?.rise ?? 0) * 4 * part * (1 - part) };
    if (glide && this.hold)
      this.hold.scale = glide.fromScale + ((glide.scale ?? glide.fromScale) - glide.fromScale) * gone;
    if (glide?.faces) this.faces = glide.faces;
    else {
      const { front, back } = this.puppet.sides ?? {};
      // The ground is seen from the side, so a step into it is short in the picture.
      const steep = Math.abs(dy) > Math.abs(dx) * 0.8;
      if (steep && !glide && dy > 1 && front) this.faces = 'front';
      else if (steep && !glide && dy < -1 && back) this.faces = 'back';
      else if (Math.abs(dx) > 1) this.faces = dx < 0 ? 'left' : 'right';
    }
    if (part >= 1) this.endWalk(true);
  }

  /** How fast it walks when it is in no hurry, in units in a second. */
  get pace(): number {
    return SPEED * Math.max(this.scale, 0.3);
  }

  /** How fast it is walking now. */
  get going(): number {
    const { walk } = this;
    return walk && walk.ms > 0 ? (walk.length / walk.ms) * 1000 : 0;
  }

  /** `on` means that the feet go on, only somewhere else. */
  endWalk(arrived: boolean, on = false): void {
    const { walk } = this;
    if (!walk) return;
    this.walk = undefined;
    if (!on) this.soften();
    if (arrived) {
      this.at = walk.path.at(-1) ?? this.at;
      if (this.hold && walk.glide?.scale !== undefined) this.hold.scale = walk.glide.scale;
      if (walk.faces) this.faces = walk.faces;
    }
    walk.done(arrived);
  }

  soften(): void {
    this.soft = { from: this.last, passed: 0 };
  }

  private pose(calm: boolean): void {
    const { seen: puppet, walk } = this;
    const resting = this.moveOf(this.loop);
    const walking = walk && this.moveOf(walk.glide ? (walk.glide.move ?? '') : 'walk');
    let base: Pose = {};
    if (walk && walking && walk.glide) base = poseAt(walking, walk.passed);
    else if (walk && walking)
      base = poseAt(walking, puppet.stride ? (this.trod / puppet.stride) * walking.ms : walk.passed);
    else if (resting) base = poseAt(resting, calm && resting.loop ? 0 : this.loopPassed);
    const target = together(
      base,
      this.mood === undefined ? undefined : puppet.moods?.[this.mood],
      this.speaking > 0 ? this.mouth() : undefined,
      this.untilBlink < 0 && !calm ? puppet.blink : undefined,
      this.gesture && poseAt(this.gesture.move, this.gesture.passed),
    );
    this.last = this.softly(target);
    this.show(this.last);
  }

  /** With a voice the mouth is shut in the pauses, and otherwise it goes on evenly. */
  private mouth(): Pose | undefined {
    const { talk } = this.seen;
    if (!talk || (this.level && this.level() < QUIET)) return undefined;
    const mouths = mouthsOf(talk);
    return mouths[Math.floor(this.speaking / MOUTH) % mouths.length];
  }

  private softly(target: Pose): Pose {
    const { soft } = this;
    if (!soft) return target;
    soft.passed += this.figures.frame;
    if (soft.passed >= SOFT) {
      this.soft = undefined;
      return target;
    }
    const between = mix(soft.from, target, soft.passed / SOFT);
    // Only turns and places change softly. A new drawing is seen at once.
    for (const [id, bend] of Object.entries(between)) {
      const { shows, adds } = target[id] ?? {};
      if (shows === undefined) delete bend.shows;
      else bend.shows = shows;
      if (adds === undefined) delete bend.adds;
      else bend.adds = adds;
    }
    return between;
  }

  private show(pose: Pose): void {
    const { box, seen: puppet, scale, colour } = this;
    // Moves and moods of another side may name parts that this one does not have.
    const shown: Phaser.GameObjects.Image[] = [];
    for (const part of layOut(puppet, pose)) {
      const drawing = puppet.parts.find((p) => p.id === part.id)?.drawings[part.shows];
      let image = this.images.get(part.id);
      if (!drawing) {
        image?.setVisible(false);
        continue;
      }
      const texture = this.figures.textureOf(drawing.source);
      if (!image) {
        image = this.figures.scene.make.image({ key: texture }, false);
        this.images.set(part.id, image);
        box.add(image);
      }
      if (image.texture.key !== texture) image.setTexture(texture);
      const density = drawing.density ?? 1;
      image
        .setVisible(true)
        .setOrigin(drawing.joint[0] / image.width, drawing.joint[1] / image.height)
        .setPosition(part.x, part.y)
        .setAngle(part.turn)
        .setScale(part.wide / density, part.tall / density);
      if (image.tintTopLeft !== colour) image.setTint(colour);
      shown.push(image);
    }
    inOrder(box, shown);
    const mirrored = puppet === this.puppet && this.side !== (puppet.faces ?? 'right');
    box.setScale(mirrored ? -scale : scale, scale).setDepth(this.foot);
  }
}

/** Everybody in the picture. */
export class Figures {
  floor?: Floor;
  /** The player can do something now, and nothing is being shown. Then people do things by themselves. */
  free = false;
  /** Large square pixels stay sharp. */
  pixels = false;
  /** Somebody says something to nobody. */
  mutter?: (id: string, text: string) => void;
  /** A foot of somebody comes down. */
  trodden?: (id: string) => void;
  /** How long the frame that is being drawn took, in milliseconds. */
  frame = 0;
  private puppets: Record<string, DrawnPuppet> = {};
  private readonly all = new Map<string, Figure>();
  private readonly textures = new Map<HTMLCanvasElement | HTMLImageElement, string>();
  private made = 0;

  constructor(
    readonly scene: Phaser.Scene,
    /** The height of the picture. */
    public stageHeight: number,
    private readonly tween: (ms: number, step: (t: number) => void) => Promise<void>,
    readonly calm: () => boolean,
  ) {}

  get empty(): boolean {
    return this.all.size === 0;
  }

  /** Takes the drawings of another look into use. Everybody stays where they are. */
  setPuppets(puppets: Record<string, DrawnPuppet>): void {
    this.puppets = puppets;
    for (const [id, figure] of this.all) {
      const puppet = puppets[figure.cast.puppet ?? id];
      if (puppet) figure.dress(puppet);
      else this.remove(id);
    }
    const used = new Set(
      Object.values(puppets)
        .flatMap((p) => p.parts.flatMap((q) => Object.values(q.drawings)))
        .map((d) => d.source),
    );
    for (const [source, key] of this.textures) {
      if (used.has(source)) continue;
      this.scene.textures.remove(key);
      this.textures.delete(source);
    }
  }

  /**
   * Puts everybody in their places. Somebody who has walked stays there, until the cast gives them another place than
   * the last time. `cut` means that this is a new room, so nobody was here before.
   */
  async cast(list: Cast[], ms: number, cut: boolean): Promise<void> {
    if (cut) for (const id of [...this.all.keys()]) this.remove(id);
    const waits: Promise<unknown>[] = [];
    for (const [id, figure] of this.all)
      if (!list.some((c) => c.id === id))
        waits.push(this.fade(figure, 0, ms).then(() => this.remove(id, figure)));
    for (const cast of list) {
      const figure = this.all.get(cast.id);
      if (!figure) {
        const made = this.make(cast);
        if (made && !cut) waits.push(this.fade(made, 1, ms));
        continue;
      }
      const old = figure.cast;
      figure.cast = cast;
      if (old.puppet !== cast.puppet) {
        const puppet = this.puppets[cast.puppet ?? cast.id];
        if (puppet) figure.dress(puppet);
      }
      figure.feel(cast.mood);
      figure.settle(cast.move ?? 'rest');
      const moved = old.x !== cast.x || old.y !== cast.y || old.scale !== cast.scale;
      if (moved && cast.walks) waits.push(this.walk(cast.id, cast, cast.faces));
      else if (moved || (cast.faces !== undefined && old.faces !== cast.faces))
        this.place(cast.id, moved ? cast : {}, cast.faces);
    }
    await Promise.all(waits);
  }

  has(id: string): boolean {
    return this.all.has(id);
  }

  placeOf(id: string): (Spot & { scale: number; faces: Faces; tall: number; foot: number }) | undefined {
    const figure = this.all.get(id);
    if (!figure) return undefined;
    const { at, scale, faces, tall, foot } = figure;
    return { ...at, scale, faces, tall, foot };
  }

  /** Where the faces of everybody are now. */
  get heads(): { id: string; x: number; y: number; w: number; h: number }[] {
    return [...this.all].flatMap(([id, { face }]) => (face ? [{ id, ...face }] : []));
  }

  /** The colour of the light on somebody. */
  colourOf(id: string): number | undefined {
    return this.all.get(id)?.colour;
  }

  /** Somebody waits where they are, or goes on with what they do by themselves. */
  wait(id: string, waits: boolean): void {
    const figure = this.all.get(id);
    if (!figure || figure.waits === waits) return;
    figure.waits = waits;
    if (waits) figure.endWalk(false);
  }

  /** In a still picture somebody who goes somewhere is on the way out of sight or back. */
  jumping(id: string): boolean {
    return this.all.get(id)?.jumps === true;
  }

  /** Milliseconds until the hand is there. */
  touch(id: string, move: string): number {
    return this.all.get(id)?.touch(move) ?? 0;
  }

  /** Puts somebody somewhere at once. */
  place(id: string, at: Partial<Spot>, faces?: Faces): void {
    const figure = this.all.get(id);
    if (!figure) return;
    figure.endWalk(false);
    if (at.x !== undefined || at.y !== undefined) figure.hold = undefined;
    figure.at = { x: at.x ?? figure.at.x, y: at.y ?? figure.at.y };
    if (faces) figure.faces = faces;
  }

  /** Begins a move. Gives the time it takes, in milliseconds, so that a cue can wait for it. */
  play(id: string, move: string): number {
    return this.all.get(id)?.play(move) ?? 0;
  }

  mood(id: string, mood: string | undefined): void {
    this.all.get(id)?.feel(mood);
  }

  /** Everybody looks the way the cast says again. */
  calmDown(): void {
    for (const figure of this.all.values()) {
      figure.feel(figure.cast.mood);
      figure.speak(0);
    }
  }

  /** The figure that says the lines of a speaker. */
  speaker(name: string): string | undefined {
    for (const [id, figure] of this.all) if ((figure.cast.name ?? id) === name) return id;
    return undefined;
  }

  /** `level` tells how loud a voice is, so that the mouth goes with it. */
  speak(id: string, ms: number, level?: () => number): void {
    this.all.get(id)?.speak(ms, level);
  }

  /** Looks towards a place. */
  face(id: string, x: number): void {
    const figure = this.all.get(id);
    if (figure && Math.abs(x - figure.at.x) > 4) figure.faces = x < figure.at.x ? 'left' : 'right';
  }

  /**
   * Walks somewhere, around whatever is in the way. True when it got there, false if something else came between. A player
   * who wants a still picture sees a short fade instead. Without a `pace`, in units in a second, somebody who has far to
   * go hurries.
   */
  async walk(id: string, to: Spot, faces?: Faces, pace?: number): Promise<boolean> {
    const figure = this.all.get(id);
    if (!figure) return true;
    const walking = figure.walk !== undefined && !figure.walk.glide;
    figure.endWalk(false, walking);
    figure.hold = undefined;
    const path = this.wayFor(figure, to);
    const length = lengthOf(figure.at, path);
    if (length < 6) {
      if (faces) figure.faces = faces;
      return true;
    }
    if (this.calm()) {
      const jump = ++figure.jumped;
      figure.jumps = true;
      await this.fade(figure, 0, 110);
      // Somebody who has been sent somewhere else meanwhile goes only there.
      if (jump !== figure.jumped) return false;
      this.place(id, path.at(-1) ?? to, faces);
      await this.fade(figure, 1, 110);
      if (jump !== figure.jumped) return false;
      figure.jumps = false;
      return true;
    }
    const ms = (length / (pace ?? Math.max(figure.pace, Math.min((length / LONG) * 1000, HURRY)))) * 1000;
    this.stepAside(figure, path);
    if (!walking) figure.soften();
    return new Promise((done) => {
      figure.walk = { from: { ...figure.at }, path, length, ms, passed: 0, faces, done };
    });
  }

  /**
   * Moves straight to a place without minding the floor: up a ladder, through the air, out of the picture. The one who
   * moves stays as large and as far in front as they were, until the cast or a walk puts them on the ground again.
   */
  async glide(id: string, to: Spot, how: Glide): Promise<boolean> {
    const figure = this.all.get(id);
    if (!figure) return true;
    figure.endWalk(false);
    figure.hold = { scale: figure.scale, foot: figure.foot };
    const { fromScale, foot } = { fromScale: figure.scale, foot: figure.foot };
    if (this.calm()) {
      await this.fade(figure, 0, 110);
      this.place(id, to, how.faces);
      figure.hold = { scale: how.scale ?? fromScale, foot };
      await this.fade(figure, 1, 110);
      return true;
    }
    const path = [{ x: to.x, y: to.y }];
    const from = { ...figure.at };
    figure.soften();
    return new Promise((done) => {
      figure.walk = {
        from,
        path,
        length: lengthOf(from, path),
        ms: how.ms,
        passed: 0,
        faces: how.faces,
        glide: { ...how, fromScale },
        done,
      };
    });
  }

  /** Where somebody would walk over on the way to a place. */
  plan(id: string, to: Spot): Spot[] {
    const figure = this.all.get(id);
    return figure ? alongAll(figure.at, this.wayFor(figure, to)) : [];
  }

  /** What is left of the way of somebody who is walking. */
  ahead(id: string): Spot[] {
    const figure = this.all.get(id);
    const { walk } = figure ?? {};
    if (!figure || !walk || walk.glide) return [];
    const gone = walk.ms > 0 ? Math.min(walk.passed / walk.ms, 1) : 1;
    const all = alongAll(walk.from, walk.path);
    return all.slice(Math.floor(gone * all.length));
  }

  /** Around those who stand in the way, if there is room. */
  private wayFor(figure: Figure, to: Spot): Spot[] {
    const { floor } = this;
    if (!floor) return [{ x: to.x, y: to.y }];
    const blocks = [...this.all.values()].flatMap((other) =>
      other === figure || !other.cast.solid || other.cast.yields || other.box.alpha < 0.5
        ? []
        : [around(other.at, other.cast.solid * other.scale)],
    );
    if (blocks.length === 0) return pathOn(floor, figure.at, to);
    const crowded = { ...floor, blocks: [...(floor.blocks ?? []), ...blocks] };
    return pathOn(reaches(crowded, figure.at, to) ? crowded : floor, figure.at, to);
  }

  /** Those who yield make way for somebody who comes through them. */
  private stepAside(figure: Figure, path: Spot[]): void {
    const { floor } = this;
    if (!floor) return;
    const spots = [figure.at, ...path];
    for (const other of this.all.values()) {
      const wide = (other.cast.solid ?? 60) * other.scale;
      if (other === figure || !other.cast.yields || other.walk) continue;
      for (const [i, b] of spots.entries()) {
        const a = spots[i - 1];
        if (!a) continue;
        const [dx, dy] = [b.x - a.x, b.y - a.y];
        const length = Math.hypot(dx, dy) || 1;
        const along = ((other.at.x - a.x) * dx + (other.at.y - a.y) * dy) / length;
        const off = ((other.at.x - a.x) * -dy + (other.at.y - a.y) * dx) / length;
        if (along < 0 || along > length + wide || Math.abs(off) > wide) continue;
        const sides = [Math.sign(off) || 1, -(Math.sign(off) || 1)].map((side) => {
          const far = side * wide * 1.6 - off;
          return nearest(floor, { x: other.at.x - (dy / length) * far, y: other.at.y + (dx / length) * far });
        });
        const free = sides.find((spot) => distance(spot, other.at) > wide * 0.5);
        if (free) this.walk(other.cast.id, free);
        break;
      }
    }
  }

  /** Those who follow somebody go after them. */
  private follow(figure: Figure): void {
    const { follows } = figure.cast;
    const leader = follows && this.all.get(follows.who);
    if (!leader || leader.hold || leader.jumps || figure.waits || figure.jumps) return;
    const near = (follows.near ?? NEAR) * figure.scale;
    const goal = figure.walk ? (figure.walk.path.at(-1) as Spot) : figure.at;
    if (distance(goal, leader.at) <= near * 1.25) return;
    const [dx, dy] = [figure.at.x - leader.at.x, figure.at.y - leader.at.y];
    const length = Math.hypot(dx, dy) || 1;
    const to = { x: leader.at.x + (dx / length) * near * 0.9, y: leader.at.y + (dy / length) * near * 0.3 };
    // Whoever is left behind runs, and does not lose sight of somebody who hurries.
    const behind = distance(figure.at, leader.at) > near * 2.5 ? 1.35 : 1.05;
    const pace = Math.max(figure.pace, (leader.walk ? leader.going : leader.pace) * behind);
    this.walk(figure.cast.id, this.floor ? nearest(this.floor, to) : to, undefined, pace);
  }

  /** How fast somebody walks who is in no hurry, in units in a second. */
  paceOf(id: string): number {
    return this.all.get(id)?.pace ?? SPEED;
  }

  /** Whatever has begun is over: nobody is on the way or in the middle of a move. */
  settleDown(): void {
    for (const figure of this.all.values()) {
      figure.endWalk(true);
      figure.settle(figure.cast.move ?? 'rest');
      figure.speak(0);
    }
  }

  /** Somebody who is walking is there at once. */
  hurry(id: string): void {
    this.all.get(id)?.endWalk(true);
  }

  /** Somebody who is walking stops where they are. */
  stop(id: string): void {
    this.all.get(id)?.endWalk(false);
  }

  step(ms: number, offset: (near: number) => [number, number]): void {
    this.frame = ms;
    for (const figure of this.all.values()) {
      figure.busy(ms);
      this.follow(figure);
      figure.step(ms, this.calm());
      const [dx, dy] = offset(nearness(figure.foot, this.stageHeight));
      figure.box.setPosition(figure.at.x + dx, figure.at.y + dy);
    }
  }

  textureOf(source: HTMLCanvasElement | HTMLImageElement): string {
    const known = this.textures.get(source);
    if (known) return known;
    const key = `drawing-${++this.made}`;
    if (source instanceof HTMLCanvasElement) this.scene.textures.addCanvas(key, source);
    else this.scene.textures.addImage(key, source);
    if (this.pixels) this.scene.textures.get(key).setFilter(1);
    this.textures.set(source, key);
    return key;
  }

  private make(cast: Cast): Figure | undefined {
    const puppet = this.puppets[cast.puppet ?? cast.id];
    if (!puppet) {
      console.warn(`No such puppet: ${cast.puppet ?? cast.id}`);
      return undefined;
    }
    const figure = new Figure(this, cast, puppet);
    this.all.set(cast.id, figure);
    return figure;
  }

  private remove(id: string, figure = this.all.get(id)): void {
    if (!figure) return;
    figure.endWalk(false);
    figure.box.destroy();
    if (this.all.get(id) === figure) this.all.delete(id);
  }

  private fade(figure: Figure, to: number, ms: number): Promise<void> {
    const from = to === 0 ? figure.box.alpha : 0;
    return this.tween(ms, (t) => {
      if (figure.box.scene) figure.box.setAlpha(from + (to - from) * t);
    });
  }
}
