import type { ArtPlan } from '../src/engine/view/art-plan';
import { cottageAt, kitchenSmoke, petticoat, wetBracken } from '../src/show/drawn/cottage';
import { downsByDay, downsInTheEvening, downsInTheMorning, pot } from '../src/show/drawn/downs';
import {
  badgerBox,
  banner,
  garlandPiece,
  garlands,
  inFront,
  laceCurtain,
  nosebag,
  villageAt,
} from '../src/show/drawn/village';
import { figures } from '../src/show/figures';

/**
 * Everything that is painted for this game. The words are chosen with what the first paintings taught: `docs/style.md`.
 */
const HILL =
  'On the left, far below, a small village with a church tower in a wide vale, thin smoke rising straight up from every chimney, white roads, orchards. A thatched cottage. A big old flat slab of grey sarsen stone, rough and crooked, with lichen on it. On the left one narrow path of white chalk comes down from the cottage and joins another one from the lower left corner, beside a signpost of bare smooth wood, and both lose themselves in the grass in the middle. On the right a natural dark cave in a broken bank of white chalk with grass hanging over it, and pointed dark junipers. In front of the cave and in the whole lower right corner is unbroken short grass. In front white clover grows wild in loose clumps in the short grass and thins out to all sides. The top of the hill is bare grass against the sky, quiet and deserted.';
const STREET =
  'The street of a small village in the south of England about the year 1500. On the left the square flint tower of a church with battlements, and a low churchyard wall before it. In the open arch of the tower a large bronze bell is seen. A bell rope comes out of the tower over a wooden arm and hangs beside the tower, tied up in a loop. In the middle the long front of an old half-timbered inn: oak timbers, warm cream plaster, a tiled roof, three small lattice windows on the upper floor, one large lattice window beside the door on the ground floor with an empty window box under it, and a wooden sign with a mug on it. On the right a small stable of boards with a tiled roof, dark inside, with the lower half of its door shut. In front of it a long stone trough full of water, and beside it a heap of golden straw. Behind the stable a white road leads up a green hill to a small thatched cottage. The road in front is trodden pale earth with stones in it, wide and empty.';
/** Home, as it is at any hour. */
const ROOM =
  'One low room in a thatched cottage in the south of England about the year 1500, seen from inside, with walls of old warm lime plaster between oak timbers, heavy oak beams under the roof and a floor of worn flagstones with a round rag mat. From left to right: a shut door of oak planks with iron hinges; a small bookshelf on the wall, with old brown books on the left half and coloured books on the right half; a wooden bed with a patchwork quilt; an oak table under a window with four panes; a clothes line with two wooden pegs on the wall; a large stone hearth with an oak beam, a black iron kettle on a hook over the fire, a jug and a plate on the mantelpiece, and an old brown felt hat on a hook; and a door of oak planks whose upper half stands open, so that one sees the hill outside.';
const FLOCK = 'Eight sheep sit in a half circle in the grass and look up the hill.';

export const plan: ArtPlan = {
  folder: 'art/full',
  out: 'public/art/full',
  cut: 'src/show/full.json',
  style:
    'a richly finished English storybook watercolour of about 1900: fine sepia pen lines and hatching under many glowing transparent layers of colour, soft edges in the distance, visible paper grain and brush marks, painted up to the edges',
  light: 'warm low golden light of the setting sun from the left, long soft violet shadows, mist in the vale',
  paper: '#e9e2d0',
  figures: figures(),
  places: {
    downs: {
      words: `The chalk Downs in the south of England at sunset, about the year 1500. ${HILL} There is a light in the window of the cottage. ${FLOCK} A large pale full moon comes up behind the junipers. Long thin soft clouds.`,
      draw: downsInTheEvening(),
      // Two have been turned down, so this is the fourth again, whose light and sky are the best.
      seed: 2,
      things: {
        pot: {
          words:
            'a round black iron cooking pot with a handle, its lid leaning against it, on a blue and white checked cloth in the grass',
          paint: [pot],
          foot: 815,
        },
      },
    },
    'downs-day': {
      words: `The chalk Downs in the south of England on a bright afternoon in early summer, about the year 1500. ${HILL} ${FLOCK} A blue sky with soft white clouds and a few rooks.`,
      light: 'warm clear light of an afternoon in June from the left, soft shadows, blue haze over the vale',
      draw: downsByDay(),
    },
    'downs-morning': {
      words: `The chalk Downs in the south of England early on a perfectly clear morning, about the year 1500. ${HILL} The sky is wide, pale and clear, with one thin cloud. Dew in the grass.`,
      light:
        'cool clear light of the early morning from the left, long light shadows, everything sharp to the horizon',
      draw: downsInTheMorning(),
    },
    cottage: {
      words: `${ROOM} In the bed somebody lies all covered up under the quilt, with a tuft of grey hair on the pillow and a pair of big brown boots looking out at the other end. On the table are a loaf of bread, a bowl and a burning candle. Through the window and the door one sees the green hill with the setting sun.`,
      light:
        'warm light of the fire and of one candle, the last golden evening light in the window and the door, soft brown shadows in the corners',
      draw: cottageAt('evening'),
    },
    'cottage-day': {
      words: `${ROOM} In the bed somebody lies all covered up under the quilt, with a tuft of grey hair on the pillow and a pair of big brown boots looking out at the other end. On the table are a loaf of bread, a bowl and a pewter jug. A small low fire. Through the window and the door one sees the green hill, a white path and a blue sky.`,
      light: 'bright soft daylight from the window and from the open half of the door, warm shadows',
      draw: cottageAt('day'),
      things: {
        flannel: {
          words:
            'a wide bright red flannel petticoat that hangs from the clothes line, held by two wooden pegs',
          paint: [petticoat],
        },
        bracken: {
          words:
            'a heap of wet green and brown fern fronds on the floor beside the hearth, dripping, in a small puddle',
          paint: [wetBracken],
        },
        smoke: {
          words:
            'thick soft pale grey smoke that fills the whole opening of the hearth, hides the kettle and curls up over the mantelpiece',
          paint: [kitchenSmoke],
        },
      },
    },
    'cottage-night': {
      words: `${ROOM} The bed is made and flat, with the quilt smooth over it. On the table are five bowls and a burning candle, and a wooden bucket stands on the floor beside it. Outside the window is the head of a very large friendly blue dragon, so close that one sees only his blue scales and one big amber eye that looks in. Through the upper half of the door one sees the dark hill under the stars.`,
      light:
        'night, a warm bright fire in the hearth and one candle, golden light on the walls, soft dark corners',
      draw: cottageAt('night'),
    },
    village: {
      words: `${STREET} A sky with soft white clouds. A string with nine three-cornered flags in yellow, cream, green and blue hangs over the street. The door of the inn stands open. In front of the inn is a wooden bench with a steel helmet on it, upside down, in which a brown hen sits, and a table with a cream cloth and four rows of small round golden pies.`,
      light: 'warm bright light of a summer afternoon from the left, soft shadows',
      draw: villageAt('day'),
      layers: [
        { id: 'half-door', ...inFront['half-door'] },
        { id: 'trough', ...inFront.trough },
      ],
      things: {
        curtain: {
          words:
            'a white lace curtain with a pattern of flowers, that hangs behind the panes of the large window',
          paint: [laceCurtain],
        },
        garlands: {
          words:
            'thick green garlands of fresh oak leaves with small yellow bows, that hang along the beam of the inn',
          paint: [garlands],
        },
        'garland piece': {
          words: 'one more green garland of oak leaves with a small yellow bow in the middle of the beam',
          paint: [garlandPiece],
        },
        nosebag: { words: 'a nosebag of coarse linen full of oats, that hangs on a nail', paint: [nosebag] },
        box: {
          words:
            'a wooden box with bars and a brass padlock in the dark stable, and in it a sleeping badger with a black and white striped face',
          paint: [badgerBox],
        },
      },
    },
    'village-night': {
      words: `${STREET} It is late at night. A dark blue sky with small stars and a pale full moon behind the church. The windows are dark, and the door of the inn is shut, with one burning lantern beside it. In front of the inn is an empty wooden bench, and a table with a crumpled cream cloth, two plates with crumbs, a green felt hat and a sleeping brown hen. In the window of the small cottage on the hill is one golden light.`,
      light:
        'soft blue moonlight from the left, and the warm golden light of one lantern at the door of the inn',
      draw: villageAt('night'),
      things: {
        banner: {
          words:
            'a wide banner of plain cream linen, smooth and unwritten, that hangs on two strings between the inn and the stable',
          paint: [banner],
        },
      },
    },
  },
  films: {
    boy: {
      words:
        'It is a boy of ten years, a shepherd’s son of long ago: slim, with a friendly thoughtful face, rosy cheeks and brown eyes. His thick tousled straw-coloured hair stands up at the crown.',
      details: [
        'straw-yellow tousled hair that stands up in three tufts at the crown, and covers the upper half of the ears',
        'brown freckles over the nose and the cheeks',
        'a loose smock of ochre-brown linen that reaches to the knees',
        'rows of fine brown zigzag stitches across the chest of the smock',
        'one broad round cream collar on the smock',
        'one narrow cream cuff at the end of each long sleeve',
        'one large square patch pocket with a button on the front of his right hip, and the top of a dark green book looks out of it',
        'smooth plain cloth over his left hip',
        'dark brown breeches that end under the knee',
        'thick grey ribbed stockings',
        'heavy brown leather boots with laces',
      ],
      moves: { walk: 8, sits: 1 },
      mouths: ['a', 'o'],
      sides: { front: 4, back: 4 },
    },
    dragon: {
      bare: true,
      words:
        'It is a very large, old, gentle, wingless dragon of the fairy tales, with a smooth broad back. He has a long heavy body with a round belly, a strong curved neck, a long scaly head with a broad round snout and a smooth forehead, and a kind, sleepy, amused look under heavy scaly eyelids.',
      details: [
        'scales from the snout to the tail, deep blue on the back, the sides, the legs and the head, turning into tender green on the throat and the belly',
        'two long pointed ears of thin skin stretched between three ribs, blue outside and pale pink inside, laid back over the neck',
        'one row of ochre-yellow pointed plates from the forehead over the back of the head, the neck and the back to the end of the tail',
        'one small white tooth that looks out of the shut mouth',
        'big amber eyes',
        'a tail that ends in one yellow spike',
        'big soft paws with four pale claws',
      ],
      moves: {
        down: 1,
        back: 1,
        laughs: 1,
        'red-rest': 1,
        'red-down': 1,
        'red-back': 1,
        'red-stands': 1,
        'red-rears': 1,
        'red-sleeps': 1,
      },
      moods: ['glad', 'hungry', 'afraid', 'sad'],
      mouths: ['a', 'e'],
      // He and three more of him on each: there is not room for more.
      sheets: 3,
    },
  },
};
