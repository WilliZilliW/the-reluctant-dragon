import { CHILD, type DollOf, sitsOnTheGround } from '../../engine/core/doll';
import {
  face,
  hands,
  legs,
  pocket,
  roundCollar,
  shortHair,
  sleeves,
  smock,
} from '../../engine/core/doll-wear';
import { joined } from '../../engine/core/solid';
import { dollFigure } from '../../engine/view/doll';

/**
 * The Boy: about ten, a shepherd's son who reads. What never changes about him: the straw-coloured hair that stands up at
 * the crown, freckles, a smock with a broad round collar, one pocket on his right hip with a green book in it, dark
 * breeches, grey stockings, brown boots. Nothing of his is red: that is kept for the flannel.
 */
const [LINEN, CREAM, SEAM] = ['#c4a165', '#f3ecd6', '#9c7c48'];
export const SKIN = '#f1cdb2';
export const boy: DollOf = {
  build: CHILD,
  dressed: (bones, now) => {
    const worn = smock(bones, { colour: LINEN, placket: SEAM, buttons: '#6e502c' });
    const arms = sleeves(bones, { colour: LINEN, cuff: CREAM });
    const sleevesOnly = arms.filter(({ id }) => /sleeve/.test(id)).map(({ solid }) => solid);
    return [
      worn.part,
      face(
        bones,
        { skin: SKIN, eyes: '#603e26', brows: '#b08842', lips: '#b06252', blush: '#eeb8a2', freckles: SEAM },
        now,
      ),
      shortHair(bones, {
        colour: '#dcb464',
        strands: '#b08842',
        tufts: [
          [
            [-1, 22, -5.5],
            [-3.8, 25.2, -9.1],
          ],
          [
            [2, 22.4, -4.5],
            [1.2, 26.4, -7.9],
          ],
          [
            [3.4, 21.4, -5.5],
            [5.2, 24, -9.7],
          ],
        ],
      }),
      ...pocket(bones, worn, { seam: SEAM, holds: { id: 'book', colour: '#2f5f48', edge: '#f0e6cc' } }),
      ...legs(
        bones,
        { breeches: '#5f6350', stockings: '#93949a', boots: '#8f5f3d', soles: '#5c3c28', laces: '#4a3a30' },
        worn.solid,
      ),
      ...arms,
      ...hands(bones, { colour: SKIN }),
      roundCollar(bones, { colour: CREAM, over: joined(worn.solid, ...sleevesOnly), yoke: worn.yoke }),
    ];
  },
};

export const boyDoll = () =>
  dollFigure({
    ...boy,
    tall: 280,
    density: 3,
    moves: { sits: { ms: 1000, loop: true, farther: 1, stances: [sitsOnTheGround(CHILD)] } },
  });
