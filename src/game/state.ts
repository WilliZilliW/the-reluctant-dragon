import type { GameDef, GameState, HotspotDef, ItemDef, TalkDef, Turn } from '../engine/core/types';

/** Everything that the story remembers, besides where the hero is and what they carry. */
export type Facts = {
  /** The baker has told what is wrong. */
  asked: boolean;
  /** The horseshoe is not over the door any more, and the kite has lost its string. */
  magnet: boolean;
  string: boolean;
  needle: boolean;
  /** The hero has read the name of the dog. */
  named: boolean;
  dog: 'asleep' | 'gone';
  fed: boolean;
};

export const start = {
  view: 'square',
  variant: 'day',
  flags: {
    asked: false,
    magnet: false,
    string: false,
    needle: false,
    named: false,
    dog: 'asleep',
    fed: false,
  } satisfies Facts as Facts,
};

export type State = Readonly<GameState<Facts>>;
export type Doing = Turn<Facts>;
export type Hotspot = HotspotDef<Facts>;
export type Item = ItemDef<Facts>;
export type Talk = TalkDef<Facts>;
export type Game = GameDef<Facts>;
