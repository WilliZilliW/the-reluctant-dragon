import type { Cue, Stage } from '../engine/play';
import type { PlayOptions } from '../engine/view/sound-desk';
import type { Facts } from '../game/state';
import { HALF_OUT, IN_CAVE, KNIGHT } from './cast';
import { flight } from './looks';

type Show = Stage<Facts>;

/**
 * Something white or bright over the whole picture for a while, until there is a drawing of it. `thick` lies there for a
 * moment, and the story goes on behind it: whatever changes in the picture then, changes unseen.
 */
function veil(stage: Show, colour: string, ms: number, thick = false): Promise<void> {
  const cloth = document.createElement('div');
  cloth.className = 'veil';
  cloth.style.background = colour;
  cloth.style.opacity = '0';
  stage.root.append(cloth);
  const [full, thins, enough] = thick ? [0.3, 0.6, 0.35] : [0.3, 0.3, 0.75];
  return new Promise((done) => {
    void stage.picture
      .tween(ms, (t) => {
        cloth.style.opacity = `${t < full ? t / full : t > thins ? (1 - t) / (1 - thins) : 1}`;
        if (t >= enough) done();
      })
      .then(() => cloth.remove());
  });
}

/** Two hats go up from the people on the left, and come down again. Nobody waits for them. */
function hats(stage: Show): void {
  if (stage.skipped || stage.settings.stillCamera) return;
  const [hands, top] = [190, -50];
  void stage.picture
    .tween(1500, (t) => {
      flight.below = top + (hands - top) * (2 * t - 1) ** 2;
    })
    .then(flight.over);
}

/** Up to the dragon, back past his place, and there again. */
async function gallop(stage: Show): Promise<void> {
  stage.sound.play('gallop');
  const { y } = KNIGHT;
  await stage.glide('knight', { x: 1320, y }, { ms: 500, move: 'run', faces: 'right' });
  await stage.glide('knight', { x: 900, y }, { ms: 900, move: 'run', faces: 'left' });
  await stage.glide('knight', KNIGHT, { ms: 400, move: 'run', faces: 'right' });
  // On the ground again. Until then he has no shadow.
  stage.figures.place('knight', KNIGHT, 'right');
}

/** He is as big as a barn. */
const LARGE: PlayOptions = { rate: 0.65, pan: 0.4 };

/** Something is only heard, and the story goes on meanwhile. A lower `rate` makes a man's sneeze that of somebody large. */
const only =
  (name: string, how?: PlayOptions): Cue<Facts> =>
  async (stage) => {
    stage.sound.play(name, how);
  };

/** What moves while the story goes on. The words tell the same, so nothing is lost if a cue is skipped. */
export const cues: Record<string, Cue<Facts>> = {
  spark: async (stage) => {
    await stage.move('dragon', 'nods');
    stage.sound.play('tss', { pan: 0.6 });
    await veil(stage, 'radial-gradient(circle at 90% 80%, #ffe9a0 0, transparent 4%)', 500);
  },
  flash: async (stage) => {
    stage.sound.play('flare', { pan: 0.6 });
    await veil(
      stage,
      'radial-gradient(circle at 91% 82%, #fff2b0 0, #f0a040 8%, transparent 26%)',
      1000,
      true,
    );
  },
  sneeze: async (stage) => {
    stage.sound.play('sneeze', LARGE);
    stage.camera.shake(8, 400);
    await stage.move('dragon', 'starts');
  },
  giggles: async (stage) => {
    stage.sound.play(Math.random() < 0.5 ? 'giggles-1' : 'giggles-2', { rate: 0.75, pan: 0.3 });
    stage.camera.shake(12, 900);
    await stage.move('dragon', 'shakes');
  },
  // His head is at the rope then, and behind St George there is only his neck.
  'horse comes': (stage) => stage.walk('horse', { x: 500, y: 725 }, 'left'),
  // Away from the wall, so that her farther hand is at the rope.
  'turns round': async (stage) => stage.figures.place('boy', {}, 'right'),
  bell: async (stage) => {
    stage.describe('DONG');
    for (let i = 0; i < 3 && !stage.skipped; i++) {
      if (stage.state.flags.up) void stage.move('boy', 'pulls');
      stage.sound.play('bell', { pan: -0.7 });
      stage.camera.shake(9, 500);
      await stage.wait(1150);
    }
  },
  // His nose comes out of the cave, and goes in again. Then he comes, as far as his shoulders.
  peers: (stage) => stage.glide('dragon', { ...IN_CAVE, x: IN_CAVE.x - 70 }, { ms: 1100, faces: 'left' }),
  hides: async (stage) => {
    await stage.glide('dragon', IN_CAVE, { ms: 280, faces: 'left' });
    stage.figures.place('dragon', IN_CAVE);
  },
  'comes out': (stage) => stage.glide('dragon', HALF_OUT, { ms: 2200, faces: 'left' }),
  smoke: async (stage) => {
    stage.sound.play('sneeze', LARGE);
    stage.camera.shake(10, 500);
    await veil(stage, 'rgb(236 234 228)', 2800, true);
  },
  rises: (stage) => stage.move('dragon', 'rises'),
  'head up': (stage) => stage.move('dragon', 'lifts'),
  charge: async (stage) => {
    void stage.move('dragon', 'rears');
    await gallop(stage);
  },
  'gallops past': (stage) => gallop(stage),
  strike: async (stage) => {
    await stage.glide('knight', { x: 1450, y: KNIGHT.y }, { ms: 600, move: 'run', faces: 'right' });
    stage.camera.shake(14, 500);
    stage.sound.play('cloth', { pan: 0.5 });
    await stage.move('knight', 'strikes');
  },
  'draws back': async (stage) => {
    // Something else to do, or he would hold out the lance all the way.
    stage.figures.play('knight', 'run');
    await stage.glide('knight', KNIGHT, { ms: 900, move: 'run', faces: 'left' });
    stage.figures.place('knight', KNIGHT, 'right');
  },
  falls: async (stage) => {
    stage.sound.play('falls', { rate: 0.5, pan: 0.5 });
    stage.camera.shake(16, 600);
  },
  wakes: async (stage) => {
    stage.sound.play('snort', { rate: 0.55, pan: 0.3 });
    stage.camera.shake(6, 300);
    await stage.wait(500);
  },

  // What is only heard.
  door: only('door'),
  pot: only('lid'),
  cloth: only('cloth'),
  leaves: only('leaves'),
  dips: only('splash', { pan: 0.4 }),
  eats: only('eating', { rate: 0.75, pan: 0.3 }),
  slate: only('slate', { rate: 0.85, pan: 0.3 }),
  tock: only('tock', { pan: -0.4 }),
  munches: only('munch', { pan: 0.3 }),
  baa: only('baa', { pan: -0.6 }),
  roar: only('roar', { rate: 0.85, pan: 0.5 }),
  ooh: async (stage) => {
    stage.sound.play('ooh', { pan: -0.3 });
    hats(stage);
  },
  hats,
  hurrah: only('hurrah', { pan: -0.3 }),
  applause: only('applause', { pan: -0.3 }),
  owl: only('owl', { gain: 0.6, pan: -0.6 }),
  shutter: only('window', { gain: 0.7, pan: 0.2 }),
};
