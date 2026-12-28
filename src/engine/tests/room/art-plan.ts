import { person } from '../../core/person';
import type { ArtPlan } from '../../view/art-plan';
import type { Paint } from '../../view/picture';
import { dressed, plain } from '../../view/plain';

const rect =
  (colour: string, x: number, y: number, w: number, h: number): Paint =>
  (ctx) => {
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, w, h);
  };
const table = [rect('#6b4a2c', 500, 700, 900, 60), rect('#5a3d24', 560, 760, 60, 240)];

/** A room with a table in front of it and somebody in it, for trying out `tools/art.mjs`. */
export const plan: ArtPlan = {
  folder: 'tests/room/art',
  out: 'tests/room/art/out',
  cut: 'tests/room/art/cut.json',
  style: 'a painting',
  figures: {
    ann: dressed(person({ heads: 5 }), plain({ skin: '#d8a27a', coat: '#7a3b4b', legs: '#39465e' }), 2),
  },
  sheets: { ann: { who: ['ann'], words: 'Ann, in parts.' } },
  films: { ann: { words: 'Ann.', moves: { walk: 4 }, moods: ['cross'], mouths: ['a'] } },
  items: {
    key: { words: 'a key', paint: [rect('#b08d3c', 80, 20, 30, 160), rect('#b08d3c', 110, 150, 40, 30)] },
    bag: { words: 'a bag', paint: [rect('#5c4a2f', 20, 60, 160, 120)] },
  },
  places: {
    hall: {
      words: 'A hall.',
      draw: [rect('#c9b48c', 0, 0, 1920, 760), rect('#8a6c46', 0, 760, 1920, 320)],
      layers: [{ id: 'table', foot: 1000, paint: table }],
      // An open door is where the shut one is, so they are in two pictures.
      things: {
        shut: { words: 'a shut door', paint: [rect('#7a4a24', 200, 360, 200, 400)] },
        open: { words: 'an open door', paint: [rect('#1c1510', 200, 360, 200, 400)] },
        lamp: { words: 'a lamp', paint: [rect('#e8d9a0', 1500, 200, 90, 120)] },
      },
    },
  },
};
