import type { Cue, Stage } from '../engine/play';
import type { PlayOptions } from '../engine/view/sound-desk';
import type { Facts } from '../game/state';

type Show = Stage<Facts>;

/** Something white or bright over the whole picture for a while, until there is a drawing of it. */
async function veil(stage: Show, colour: string, ms: number): Promise<void> {
  const cloth = document.createElement('div');
  cloth.className = 'veil';
  cloth.style.background = colour;
  stage.root.append(cloth);
  cloth.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], {
    duration: ms,
    easing: 'ease-in-out',
  });
  await stage.wait(ms * 0.75);
  window.setTimeout(() => cloth.remove(), ms * 0.3);
}

/** He is as big as a barn. */
const LARGE: PlayOptions = { rate: 0.65, pan: 0.4 };

const KNIGHT = { x: 1090, y: 740 };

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
    await veil(stage, 'radial-gradient(circle at 91% 82%, #fff2b0 0, #f0a040 8%, transparent 26%)', 1000);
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
  'horse comes': (stage) => stage.walk('horse', { x: 650, y: 736 }, 'left'),
  bell: async (stage) => {
    stage.describe('DONG');
    for (let i = 0; i < 3 && !stage.skipped; i++) {
      stage.sound.play('bell', { pan: -0.7 });
      stage.camera.shake(9, 500);
      await stage.wait(1150);
    }
  },
  hides: async (stage) => {
    await stage.move('dragon', 'starts');
  },
  smoke: async (stage) => {
    stage.sound.play('sneeze', LARGE);
    stage.camera.shake(10, 500);
    await veil(stage, 'rgb(236 234 228 / 92%)', 2400);
  },
  charge: async (stage) => {
    void stage.move('dragon', 'rears');
    stage.sound.play('gallop');
    await stage.glide('knight', { x: 1390, y: 790 }, { ms: 500, move: 'run', faces: 'right' });
    await stage.glide('knight', { x: 900, y: 790 }, { ms: 900, move: 'run', faces: 'left' });
    await stage.glide('knight', KNIGHT, { ms: 600, move: 'walk', faces: 'right' });
  },
  strike: async (stage) => {
    await stage.glide('knight', { x: 1300, y: 780 }, { ms: 500, move: 'run', faces: 'right' });
    stage.camera.shake(14, 500);
    stage.sound.play('cloth', { pan: 0.5 });
    await stage.move('knight', 'points');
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
  ooh: only('ooh', { pan: -0.3 }),
  hurrah: only('hurrah', { pan: -0.3 }),
  applause: only('applause', { pan: -0.3 }),
  owl: only('owl', { gain: 0.6, pan: -0.6 }),
  shutter: only('window', { gain: 0.7, pan: 0.2 }),
};
