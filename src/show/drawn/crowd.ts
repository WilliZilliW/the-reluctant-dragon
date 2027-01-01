import { type Bones, CHILD, type DollOf, type DollPart, posed, type Stance } from '../../engine/core/doll';
import { beastly } from '../../engine/core/doll-beast';
import { breeches, gown, shirt, shoes } from '../../engine/core/doll-clothes';
import {
  beard,
  croppedHair,
  GROWN,
  grownFace,
  linenCap,
  sized,
  smoothHair,
} from '../../engine/core/doll-grown';
import { cap, HAT, hat } from '../../engine/core/doll-hats';
import { cheers, type Glad, hugsTheKnees, sitsInSkirts } from '../../engine/core/doll-stances';
import { face, hands, sleeves } from '../../engine/core/doll-wear';
import { FEELS, type Feeling } from '../../engine/core/person';
import { cone, egg, joined, on, type Solid, shared } from '../../engine/core/solid';
import { standIn } from '../../engine/view/doll-place';

/**
 * The people of three parishes who look at the fight. They are dolls like everybody else in the story, so that they sit as
 * people sit, and each is as large as somebody of that height is where they are. Nobody wears red: only the flannel is red,
 * and they shout for it.
 */
type Ctx = CanvasRenderingContext2D;

/** So many pixels a centimetre has on the hill for whoever is on the ground at this height of the picture. */
const centimetre = (y: number): number => ((y - 290) / 470) * 2.07;

interface Man {
  tall: number;
  wide?: number;
  skin: string;
  shirt: string;
  waistcoat?: string;
  breeches: string;
  hair: { colour: string; strands: string };
  belly?: number;
  wears: (bones: Bones) => DollPart[];
}
const man = ({ tall, wide = 1, skin, belly, ...of }: Man): DollOf => ({
  build: sized(GROWN, tall, wide),
  dressed: (bones, now) => [
    ...shirt(bones, {
      colour: of.shirt,
      reach: 14,
      collar: of.shirt,
      belt: '#6b452b',
      ...(belly && { belly }),
      ...(of.waistcoat && { waistcoat: { colour: of.waistcoat, reach: -8 } }),
    }),
    grownFace(
      bones,
      { skin, eyes: '#3d2a1c', brows: of.hair.strands, lips: '#9c5a48', shade: shaded(skin) },
      now,
    ),
    croppedHair(bones, of.hair),
    ...breeches(bones, { breeches: of.breeches, boots: '#5b3d28', soles: '#3f2a1b', wide: 0.9 }),
    ...sleeves(bones, { colour: of.shirt, cuff: of.shirt, wide: 5 }),
    ...hands(bones, { colour: skin, size: 1.05 }),
    ...of.wears(bones),
  ],
});
interface Woman {
  tall: number;
  skin: string;
  dress: string;
  hair: string;
  cloth: string;
  apron: string;
}
const woman = ({ tall, skin, dress, hair, cloth, apron }: Woman): DollOf => ({
  build: sized(GROWN, tall, 0.92),
  dressed: (bones, now) => [
    ...gown(bones, {
      colour: dress,
      apron: { colour: apron, band: apron, bib: 40, half: 8 },
    }),
    grownFace(
      bones,
      { skin, eyes: '#4a3324', brows: hair, lips: '#a5533f', shade: shaded(skin), kind: 3 },
      now,
    ),
    ...linenCap(bones, { colour: cloth, hair }),
    ...sleeves(bones, { colour: dress, cuff: apron, wide: 4.8 }),
    ...hands(bones, { colour: skin, size: 0.96 }),
    ...shoes(bones, { colour: '#5a3d2a', stockings: '#8b8478' }),
  ],
});
/** The parson: a short grey beard, a long black coat with a small white collar, and a round black hat. */
const parsonIn = (wears: (bones: Bones) => DollPart[]): DollOf => ({
  build: sized(GROWN, 174, 1),
  dressed: (bones, now) => [
    ...gown(bones, {
      colour: '#4a4852',
      collar: '#f3eedd',
      bust: 0,
      waist: 13,
      chest: 13,
      hem: bones.sits ? 32 : 21,
      off: bones.sits ? 0.6 : 5,
    }),
    grownFace(
      bones,
      { skin: '#eebf9c', eyes: '#3d2a1c', brows: '#a8a298', lips: '#9c5a48', shade: '#d3a47c' },
      now,
    ),
    croppedHair(bones, { colour: '#cfc9bc', strands: '#a8a298' }),
    beard(bones, { colour: '#cfc9bc' }, now),
    ...sleeves(bones, { colour: '#4a4852', cuff: '#4a4852', wide: 5.4 }),
    ...hands(bones, { colour: '#eebf9c', size: 1.02 }),
    ...shoes(bones, { colour: '#4a352a', stockings: '#3b3a44' }),
    ...wears(bones),
    ...(bones.sits ? glasses(bones) : []),
  ],
});
const straw = (bones: Bones) => hat(bones, '#e2c677', { brim: 20 });
const black = (bones: Bones) => hat(bones, '#4a4852', { brim: 18, band: '#2f2e36' });
/** Field glasses of brass, before both his eyes. Held out on his palm they were painted as buns, and he as a woman. */
const glasses = ({ head }: Bones): DollPart[] => {
  const tube = (side: number): Solid =>
    joined(
      cone([side, 12.2, 10], [side, 12.2, 16], 2.1, 2.3),
      cone([side, 12.2, 16], [side, 12.2, 23], 2.9, 3.6),
    );
  const bridge = cone([-3.4, 12.2, 15], [3.4, 12.2, 15], 1, 1);
  return [
    { id: 'glasses', colour: '#d0a040', solid: on(head, joined(tube(-3.7), tube(3.7), bridge)), folds: 0.6 },
  ];
};
/** As the women sit, with both hands at the glasses. */
const looksThroughThem: Stance = {
  ...sitsInSkirts(1),
  arms: ([-1, 1] as const).map((side) => ({
    wrist: [side * 10 - 3.5, 74, 2],
    elbow: [side, -0.7, 0.1],
    hand: [
      [side * -0.1, 0.95, 0.25],
      [-side, 0, 0.1],
    ],
  })) as unknown as Stance['arms'],
};

const child = (girl: boolean, colours: { coat: string; hair: string; on: string }): DollOf => ({
  build: sized(CHILD, girl ? 112 : 120, 0.98),
  steps: 0.7,
  dressed: (bones, now) => {
    const look = {
      skin: '#f0c5a2',
      eyes: '#4a3324',
      brows: '#7d5a30',
      lips: '#b8604f',
      size: 0.98,
      round: true,
    } as const;
    return [
      ...gown(bones, {
        colour: colours.coat,
        collar: '#f6efdc',
        waist: 9.2,
        chest: 9.8,
        hem: girl ? (bones.sits ? 25 : 18) : 13,
        high: 9,
        off: girl ? (bones.sits ? 0.6 : 13) : 30,
        bust: 0,
        childlike: true,
      }),
      face(bones, look, now),
      ...smoothHair(bones, { colour: colours.hair, strands: '#7d5a30', size: 0.96 }),
      ...(girl
        ? linenCap(bones, { colour: colours.on, hair: colours.hair, size: 0.98 })
        : cap(bones, colours.on, 0.98)
      ).filter(({ id }) => id !== 'hair'),
      ...sleeves(bones, { colour: colours.coat, cuff: '#f6efdc', wide: 3.9 }),
      ...hands(bones, { colour: '#f0c5a2', size: 0.78 }),
      ...shoes(bones, { colour: '#6f4a30', stockings: '#e0d6bf', soles: '#3d291b', size: 0.78 }),
    ];
  },
});
function shaded(colour: string): string {
  const part = (i: number) => Math.round(Number.parseInt(colour.slice(i, i + 2), 16) * 0.88);
  return `#${[1, 3, 5].map((i) => part(i).toString(16).padStart(2, '0')).join('')}`;
}

const BROWN = { colour: '#7a5232', strands: '#54361f' };
const GREY = { colour: '#b9b3a6', strands: '#8f897d' };
const old = (wears: Man['wears']) =>
  man({
    tall: 168,
    skin: '#dfa884',
    shirt: '#6d88a8',
    waistcoat: '#b59a6c',
    breeches: '#6d5c48',
    hair: GREY,
    wears,
  });
const PEOPLE: Record<string, { who: DollOf; sits: Stance }> = {
  'no cap': {
    who: man({
      tall: 172,
      skin: '#e3b08a',
      shirt: '#8a9464',
      breeches: '#6d5c48',
      hair: BROWN,
      wears: () => [],
    }),
    sits: hugsTheKnees(1),
  },
  'green cap': {
    who: man({
      tall: 172,
      skin: '#e3b08a',
      shirt: '#8a9464',
      breeches: '#6d5c48',
      hair: BROWN,
      wears: (bones) => cap(bones, '#5f7a5a'),
    }),
    sits: hugsTheKnees(1),
  },
  'grey dress': {
    who: woman({
      tall: 162,
      skin: '#ecc09b',
      dress: '#8a7aa0',
      hair: '#5a4030',
      cloth: '#f6f0dd',
      apron: '#e9dfc6',
    }),
    sits: sitsInSkirts(0.96),
  },
  'straw hat': { who: old(straw), sits: hugsTheKnees(0.98) },
  'bare head': { who: old(() => []), sits: hugsTheKnees(0.98) },
  parson: { who: parsonIn(black), sits: looksThroughThem },
  // All the hats have been in the air, and this one is not his.
  'parson in straw': { who: parsonIn(straw), sits: looksThroughThem },
  'bare parson': { who: parsonIn(() => []), sits: looksThroughThem },
  'yellow dress': {
    who: woman({
      tall: 164,
      skin: '#f0c5a2',
      dress: '#c9a566',
      hair: '#8a5a34',
      cloth: '#fbf8ee',
      apron: '#f3ecd8',
    }),
    sits: sitsInSkirts(0.96),
  },
  'brown cap': {
    who: man({
      tall: 176,
      wide: 1.08,
      skin: '#e3b08a',
      shirt: '#6b8568',
      breeches: '#5e4a37',
      hair: BROWN,
      wears: (bones) => cap(bones, '#8d6d45'),
    }),
    sits: hugsTheKnees(1.02),
  },
  'small boy': {
    who: child(false, { coat: '#a58f5c', hair: '#d3a548', on: '#5d7ba0' }),
    sits: hugsTheKnees(0.72),
  },
  'small girl': {
    who: child(true, { coat: '#8fa6bd', hair: '#a8713c', on: '#fbf8ee' }),
    sits: sitsInSkirts(0.66),
  },
};

const SHOUTS: Feeling = { ...FEELS.glad, mouth: 'a' };
/**
 * One of them on the ground at `x` and `y`: on their rug, or on their feet if it is told what they do there. `hat` draws only the
 * hat, as it sits on that head.
 */
export function somebody(
  ctx: Ctx,
  name: string,
  x: number,
  y: number,
  turned: number,
  glad?: Glad | 'hat',
): void {
  const found = PEOPLE[name];
  if (!found) throw new Error(`Nobody called ${name}`);
  const { who, sits } = found;
  const up = glad === 'hat' ? undefined : glad;
  standIn(ctx, `${name} ${glad}`, () => posed(who, up ? cheers(who.build, up) : sits, up ? SHOUTS : {}), {
    x,
    y,
    by: centimetre(y),
    turned,
    ...(glad === 'hat' && { only: (part: string) => HAT.includes(part) }),
  });
}
export type Someone = [who: string, x: number, y: number, turned: number, glad?: Glad | 'hat'];

/** A sheep that lies in the grass with its feet under it, a little over a metre long. */
export function lyingSheep(ctx: Ctx, x: number, y: number): void {
  const curls: Solid[] = [];
  for (let i = 0; i < 46; i++) {
    const a = i * 2.39996;
    const h = 1 - (i + 0.5) / 46;
    const r = Math.sqrt(Math.max(1 - h * h, 0));
    curls.push(egg([Math.cos(a) * r * 19, 17 + h * 20, Math.sin(a) * r * 38 - 6], [7.5, 7.5, 8.5]));
  }
  const wool = joined(egg([0, 16, -6], [22, 22, 42]), ...curls);
  const DARK = '#5a524a';
  standIn(
    ctx,
    'sheep',
    () =>
      beastly([
        { id: 'wool', colour: '#efe8d6', solid: shared(wool, (_x, y) => -y), folds: 2.2 },
        { id: 'neck', colour: '#efe8d6', one: 'wool', solid: cone([0, 28, 26], [0, 44, 38], 14, 10) },
        { id: 'head', colour: DARK, solid: joined(cone([0, 50, 40], [0, 41, 58], 7.4, 4.8)) },
        { id: 'tuft', colour: '#efe8d6', solid: egg([0, 57, 38], [7.5, 5.5, 7]) },
        {
          id: 'ears',
          colour: DARK,
          solid: joined(
            cone([6, 52, 38], [17, 49, 36], 2.4, 2.6),
            cone([-6, 52, 38], [-17, 49, 36], 2.4, 2.6),
          ),
        },
        {
          id: 'eyes',
          colour: '#f3ecd8',
          solid: joined(egg([5.4, 50.4, 46], [1.5, 1.7, 1.7]), egg([-5.4, 50.4, 46], [1.5, 1.7, 1.7])),
        },
        {
          id: 'feet',
          colour: DARK,
          solid: joined(cone([9, 4, 30], [9, 3, 46], 4, 3.4), cone([-9, 4, 30], [-9, 3, 44], 4, 3.4)),
        },
      ]),
    { x, y, by: centimetre(y), turned: 58 },
  );
}
