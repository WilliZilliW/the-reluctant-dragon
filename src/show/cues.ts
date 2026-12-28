import type { Cue, Stage } from '../engine/play';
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

const KNIGHT = { x: 1040, y: 815 };

/** What moves while the story goes on. The words tell the same, so nothing is lost if a cue is skipped. */
export const cues: Record<string, Cue<Facts>> = {
  spark: async (stage) => {
    await stage.move('dragon', 'nods');
    await veil(stage, 'radial-gradient(circle at 90% 80%, #ffe9a0 0, transparent 4%)', 500);
  },
  flash: (stage) =>
    veil(stage, 'radial-gradient(circle at 91% 82%, #fff2b0 0, #f0a040 8%, transparent 26%)', 1000),
  sneeze: async (stage) => {
    stage.camera.shake(8, 400);
    await stage.move('dragon', 'starts');
  },
  giggles: async (stage) => {
    stage.camera.shake(12, 900);
    await stage.move('dragon', 'shakes');
  },
  'horse comes': (stage) => stage.walk('horse', { x: 700, y: 830 }, 'left'),
  bell: async (stage) => {
    stage.describe('DONG');
    for (let i = 0; i < 3 && !stage.skipped; i++) {
      stage.camera.shake(9, 500);
      await stage.wait(620);
    }
  },
  hides: async (stage) => {
    await stage.move('dragon', 'starts');
  },
  smoke: async (stage) => {
    stage.camera.shake(10, 500);
    await veil(stage, 'rgb(236 234 228 / 92%)', 2400);
  },
  charge: async (stage) => {
    void stage.move('dragon', 'rears');
    await stage.glide('knight', { x: 1390, y: 850 }, { ms: 500, move: 'run', faces: 'right' });
    await stage.glide('knight', { x: 900, y: 850 }, { ms: 900, move: 'run', faces: 'left' });
    await stage.glide('knight', KNIGHT, { ms: 600, move: 'walk', faces: 'right' });
  },
  strike: async (stage) => {
    await stage.glide('knight', { x: 1300, y: 840 }, { ms: 500, move: 'run', faces: 'right' });
    stage.camera.shake(14, 500);
    await stage.move('knight', 'points');
  },
  wakes: async (stage) => {
    await stage.move('dragon', 'starts');
  },
};
