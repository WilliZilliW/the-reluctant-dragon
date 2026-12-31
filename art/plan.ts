import type { ArtPlan } from '../src/engine/view/art-plan';
import {
  changesInTheEvening,
  changesInTheNight,
  cottageAt,
  flagsOutside,
  kitchenSmoke,
  petticoat,
  twoOutside,
  wetBracken,
} from '../src/show/drawn/cottage';
import {
  bank,
  downsByDay,
  downsInTheEvening,
  downsInTheMorning,
  flock,
  pot,
  underTheSky,
} from '../src/show/drawn/downs';
import {
  crowdSits,
  crowdStands,
  curl,
  haze,
  pieOnStone,
  readyHeap,
  smoke,
  smokeNear,
  spear,
  spot,
  strawHeap,
} from '../src/show/drawn/hill';
import { itemPlans } from '../src/show/drawn/things';
import {
  badgerBox,
  banner,
  changesByNight,
  garlandPiece,
  garlands,
  helmet,
  inFront,
  laceCurtain,
  leftOver,
  nosebag,
  pies,
  underTheStars,
  villageAt,
} from '../src/show/drawn/village';
import { figures } from '../src/show/figures';

/**
 * Everything that is painted for this game. The words are chosen with what the first paintings taught.
 * `face` is told with every expression as well: what is not told there gets lost there.
 */
// Of a place the words tell what kind of place it is, what it is made of, and what must stay empty. They do not list what stands
// in it: whatever was drawn and named as well was painted twice. With a list of its things the room had two hats more, a third
// boot, and Father sat up in his bed, in every one of eight paintings. Without it nothing was too much.
const HILL =
  'Short smooth grass on wide bare hills, broken white chalk, grey sarsen stone with lichen, old thatch, a hazy patchwork of green and golden fields far below. The slopes of the hill are empty grass.';
const STREET =
  'The street of a small village in the south of England about the year 1500: grey flint and stone, dark old oak timbers with warm cream plaster between them, small lattice windows, tiled roofs, weathered boards. The road in front is trodden pale earth with stones in it, wide and empty.';
/** Home, as it is at any hour. */
const ROOM =
  'One low room in a thatched cottage in the south of England about the year 1500, seen from inside: warm old lime plaster between oak timbers, heavy oak beams, a floor of worn flagstones.';
/** What has been brought up for the fight. */
const HEAPED = {
  words:
    'a heap of golden straw in the grass with wet dark green fern fronds lying over it, with drops of water',
  paint: [readyHeap],
};
const SPEAR = {
  words: 'a long wooden spear with a steel point and a small yellow pennant, that lies in the grass',
  paint: [spear],
};
// They are drawn into the finished place, like whatever comes and goes. As long as they were in the drawing of the place there
// was a second flock beside the cave when the words named them, and when they did not the sheep became bushes and stones.
const FLOCK = {
  words:
    'eight woolly white sheep with black faces and black ears that lie in a half circle in the grass and look to the right',
  paint: [flock],
  // They are far away and 30 units long. On a sheet of the whole hill all eight painters made them as large as the cottage.
  enlarged: 6,
};

export const plan: ArtPlan = {
  folder: 'art/full',
  out: 'public/art/full',
  cut: 'src/show/full.json',
  style:
    'a richly finished English storybook watercolour of about 1900: fine sepia pen lines and hatching under many glowing transparent layers of colour, soft edges in the distance, visible paper grain and brush marks, painted up to the edges',
  light:
    'warm low golden light of the setting sun from the left, long soft violet shadows, a little mist only far away in the vale',
  // Nobody has this green. On the cream that it was at first, lace, aprons and a white horse were cut away with the paper.
  paper: '#c3d29a',
  bleed: [48, 32],
  figures: figures(),
  places: {
    downs: {
      words: `The chalk Downs in the south of England at sunset, about the year 1500. ${HILL} A pale full moon and long thin soft clouds.`,
      draw: downsInTheEvening(),
      after: { place: 'downs-day', stays: underTheSky },
      things: {
        sheep: FLOCK,
        pot: {
          words:
            'a round black iron cooking pot, empty, with its thin iron handle hanging down in front, and its round black lid that leans against it, on a blue and white checked cloth that lies in the grass',
          paint: [pot],
          // It was painted as white and blue as at noon, whatever was drawn.
          keep: 0.9,
          // Beside a heap of straw on the same sheet it was painted in straw. Alone, and larger, it has nothing round it.
          enlarged: 4,
          foot: 815,
        },
        ready: HEAPED,
        spear: SPEAR,
      },
    },
    'downs-day': {
      words: `The chalk Downs in the south of England on a bright afternoon in early summer, about the year 1500. ${HILL} A blue sky with soft white clouds.`,
      light:
        'warm clear light of an afternoon in June from the left, soft shadows, rich fresh greens, a little blue haze only far away at the horizon',
      // On the hill. The vale lies deeper: a metre is 35 where the sheep are, and 24 at the cottage.
      metre: { eye: 290, at: [760, 207] },
      draw: downsByDay(),
      things: {
        sheep: FLOCK,
        spot: {
          words:
            'a flat black scorch mark on the grass, cold, with a little grey ash and short singed blades',
          paint: [spot],
          enlarged: 5,
        },
        straw: { words: 'a heap of dry golden straw in the grass', paint: [strawHeap] },
        ready: HEAPED,
        spear: SPEAR,
      },
    },
    'downs-morning': {
      words: `The chalk Downs in the south of England early on a perfectly clear morning, about the year 1500. ${HILL} The sky is wide, pale and clear. Dew in the grass.`,
      light:
        'cool clear light of the early morning from the left, long light shadows, everything sharp to the horizon',
      draw: downsInTheMorning(),
      after: { place: 'downs-day', stays: underTheSky },
      // The painter left the sky as white as the smoke that has to be seen before it.
      keep: 0.5,
      // In the first round he is still inside.
      layers: [{ id: 'bank', paint: [bank], foot: 712 }],
      things: {
        // Alone on its sheet: beside so much smoke it would smoke as well.
        ready: { ...HEAPED, enlarged: 4 },
        crowd: {
          words:
            'village people of about the year 1500 who sit on three striped rugs in the grass and look to the right, a little bored: two with a green cap and a cream headcloth behind, then one with a straw hat and the parson in black with a round black hat and small brass field glasses, then in front two with a cream headcloth and a brown cap, a small boy with a blue cap and a small girl with a cream headcloth, one sheep that lies beside the parson, and a wicker basket',
          paint: [crowdSits],
          waits: true,
          foot: 900,
        },
        'crowd up': {
          words:
            'village people of about the year 1500 who stand on three striped rugs, cheer with both arms in the air and look to the right: two with a green cap and a cream headcloth behind, then one with a straw hat and the parson in black with a round black hat, then in front two with a cream headcloth and a brown cap, a small boy with a blue cap and a small girl with a cream headcloth, one sheep that lies beside the parson, a wicker basket, and two hats that fly in the air',
          paint: [crowdStands],
          waits: true,
          foot: 900,
        },
        smoke: {
          words: 'a great bank of thick soft white smoke that rolls over the hill and hides the whole vale',
          paint: [smoke],
        },
        'smoke near': {
          words:
            'a low cold heap of burnt black straw and grey ash in the grass, and thick soft white smoke in billows that climbs from it',
          paint: [smokeNear],
          foot: 760,
        },
        haze: {
          words:
            'two long flat banks of thin white morning mist that lie level across the fields of the vale, each many times as wide as it is high',
          paint: [haze],
          // Beside a heap that smokes they became columns of smoke.
          alone: true,
        },
        curl: {
          words:
            'a low cold heap of burnt black straw and grey ash in the grass, and one thin curl of white smoke that rises from it',
          paint: [curl],
          foot: 760,
        },
        pie: {
          words:
            'one small round golden-brown pie with a pinched edge and a big bite out of its right side, where its dark filling is seen, on a grey stone',
          paint: [pieOnStone],
          enlarged: 11,
        },
      },
    },
    cottage: {
      words: `${ROOM} Outside is a green hill with the setting sun.`,
      light:
        'warm light of the fire and of one candle, the last golden evening light in the window and the door, soft brown shadows in the corners',
      draw: cottageAt('evening'),
      after: { place: 'cottage-day', anew: [changesInTheEvening], only: true },
      keep: 0.6,
    },
    'cottage-day': {
      words: `${ROOM} Outside are green hills under a blue sky.`,
      light: 'bright soft daylight from the window and from the open half of the door, warm shadows',
      metre: { eye: 357, at: [760, 207] },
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
        flags: {
          words:
            'a string of nine tiny three-cornered flags in yellow, cream, green and blue outside the window, far away on the hill',
          paint: [flagsOutside],
        },
        two: {
          words:
            'far away on the hill outside the window, very small, a long blue dragon who lies in the grass and a knight in steel who sits beside him',
          paint: [twoOutside],
          waits: true,
        },
        smoke: {
          words:
            'a low heap of wet dark green fern fronds in a cold dark opening, and thick soft pale grey smoke in large billows that wells up from the leaves and climbs over the wooden shelf',
          paint: [kitchenSmoke],
        },
      },
    },
    'cottage-night': {
      // Only what is seen of him. When the words spoke of a dragon, there was a whole one at the door in every version, and no eye.
      words: `${ROOM} The four panes of the window are filled with blue scales and with one single large amber eye that has a narrow black pupil.`,
      light:
        'night, a warm bright fire in the hearth and one candle, golden light on the walls, soft dark corners',
      draw: cottageAt('night'),
      after: { place: 'cottage-day', anew: [changesInTheNight], only: true },
      // The painter lit the room as in the evening, in every version. The drawing says how dark it is.
      keep: 0.95,
    },
    village: {
      words: `${STREET} A blue sky with soft white clouds.`,
      light: 'warm bright light of a summer afternoon from the left, soft shadows',
      metre: { eye: 310, at: [745, 205] },
      draw: villageAt('day'),
      layers: [
        { id: 'half-door', ...inFront['half-door'] },
        { id: 'trough', ...inFront.trough },
      ],
      things: {
        pies: {
          words:
            'forty small round golden-brown pies with pinched edges, in four rows of ten, on the wooden steps of a baker’s stand that is on the cream cloth of a table',
          paint: [pies],
          // Forty are counted in the game, and one is 20 units wide.
          enlarged: 6,
        },
        helmet: {
          words:
            'a knight’s helmet of grey steel that lies on the bench the wrong way up, with a dark slit for the eyes and a leather strap, and a brown hen who sits in it as in a nest',
          paint: [helmet],
          waits: true,
        },
        curtain: {
          words:
            'a white lace curtain with a pattern of ferns, that hangs behind the panes of the large window',
          paint: [laceCurtain],
          // On a sheet with the bare wall, a second one was hung there in all eight versions.
          enlarged: 4,
        },
        'garland piece': {
          words: 'one more green garland of oak leaves with a short yellow ribbon in the middle of the beam',
          paint: [garlandPiece],
        },
        nosebag: { words: 'a nosebag of coarse linen full of oats, that hangs on a nail', paint: [nosebag] },
        garlands: {
          words:
            'thick green garlands of fresh oak leaves with short yellow ribbons, that hang along the beam of the inn',
          paint: [garlands],
        },
        box: {
          words:
            'a wooden box with bars and a brass padlock in the dark stable, and in it a sleeping badger with a black and white striped face',
          paint: [badgerBox],
          waits: true,
        },
      },
    },
    'village-night': {
      words: `${STREET} It is late at night, still and deserted. A dark blue sky with small stars and a pale full moon.`,
      light:
        'soft blue moonlight from the left, and the warm golden light of one lantern at the door of the inn',
      draw: villageAt('night'),
      after: { place: 'village', stays: underTheStars, anew: changesByNight, only: true },
      // The painter left the ground and the wall as light as by day, in every version.
      keep: 0.9,
      things: {
        'left over': {
          words:
            'crumbs, two empty plates, a crumpled green felt hat and a sleeping brown hen on the cream cloth of the table',
          paint: [leftOver],
          waits: true,
        },
        banner: {
          words:
            'a wide banner of plain linen, smooth and unwritten, nailed up between the inn and the stable, dim and greyish violet in the dark of the night, and a little golden only at its left end near the lantern',
          paint: [banner],
          // As the pot in the evening: linen is painted white.
          keep: 1,
        },
      },
    },
  },
  items: itemPlans,
  films: {
    boy: {
      words:
        'It is a boy of ten years, a shepherd’s son of long ago, slim and long-legged, with a calm friendly face and a small smile.',
      details: [
        'a thick untidy mop of straw-coloured hair, ruffled at the back of the crown',
        'a loose smock of dull ochre-brown linen that ends a hand above the knee',
        'one broad round cream collar',
        {
          words: 'a narrow placket with five small brown buttons from the collar down the chest',
          seen: ['side', 'front', 'other'],
        },
        'long sleeves down to the wrists, each with one cream cuff',
        {
          words: 'one large patch pocket on the front of the smock over his right hip',
          seen: ['side', 'front', 'other'],
        },
        { words: 'a dark green book that looks out of that pocket', seen: ['side', 'front', 'other'] },
        'dark olive-grey breeches to just below the knee',
        'grey stockings',
        'warm brown ankle-high leather boots with brown laces',
      ],
      face: ['brown freckles over the nose and the cheeks', 'brown eyes'],
      moves: { walk: 8, sits: 1 },
      mouths: ['a', 'o'],
      sides: { front: 4, back: 4 },
      each: 2,
    },
    dragon: {
      bare: true,
      words:
        'It is a very large, old, gentle, wingless dragon of the fairy tales, with a smooth broad back. He has a long heavy body with a round belly, a strong curved neck, a long scaly head with a broad round snout and a smooth forehead, and a kind, sleepy, amused look under heavy scaly eyelids.',
      details: [
        'scales from the snout to the tail, deep blue on the back, the sides, the legs and the head, turning into tender green on the throat and the belly',
        'two long pointed ears of thin skin stretched between three ribs, blue outside and pale pink inside, laid back over the neck',
        'one row of ochre-yellow pointed plates from the forehead over the back of the head, the neck and the back to the end of the tail',
        'a tail that ends in one yellow spike',
        'big soft paws with four pale claws',
      ],
      face: [
        'big amber eyes',
        'a broad round snout with two nostrils and a smooth forehead',
        'one small white tooth at the edge of the upper lip',
        'deep blue scales that turn into tender green under the chin',
      ],
      // His nods, his fright and his laughter are the painted head, held in other ways (see src/show/looks.ts).
      moves: { 'red-rest': 1, 'red-stands': 1, 'red-rears': 1, 'red-sleeps': 1 },
      moods: ['glad', 'hungry', 'afraid', 'sad'],
      mouths: ['a', 'e'],
      // They are painted one by one and put together on it by art/large.py.
      sheets: 1,
    },
    // The first painting of each of the others is one out of a picture with several of them: see art/large.py.
    george: {
      words:
        'It is St George, a young knight of about twenty-five, slim and polite, with a kind, a little tired face and blue eyes, clean-shaven.',
      details: [
        'smooth fair hair that falls down to the collar behind the ear',
        'plain steel armour on the shoulders, the arms and the legs, with a round steel plate on each elbow and each knee',
        'a steel collar round the neck',
        'one plain smooth cream linen tabard, down to the middle of the thighs, open at the sides',
        'a brown leather belt with a square brass buckle',
        'a small folded paper with writing that sticks up behind the belt',
        'a brown leather cuff at each wrist, and bare hands',
      ],
      face: ['blue eyes', 'the clean-shaven, a little tired face of a man of twenty-five', 'a straight nose'],
      moves: { bows: 1, starts: 1, sits: 1 },
      moods: ['afraid', 'glad', 'sad'],
      mouths: ['a', 'e'],
      sheets: 1,
    },
    innkeeper: {
      words:
        'It is an innkeeper of about fifty, short and very round, with a big belly, a double chin, a round nose and brown eyes.',
      details: [
        'a bald smooth head with one ring of brown curls round the back of it',
        'a rust-brown shirt with sleeves rolled up over the elbows, and bare forearms',
        'a clean white apron over the belly down to the hem of the shirt, tied with a cream ribbon',
        'grey-brown breeches and dark boots',
      ],
      face: [
        'round red cheeks and a double chin',
        'brown eyes',
        'a round nose',
        'the clean-shaven face of a man of fifty',
      ],
      moods: ['afraid', 'cross'],
      mouths: ['a'],
      sheets: 1,
    },
    charlotte: {
      words: 'It is Charlotte, a lively girl of nine with a round face, big green eyes and rosy cheeks.',
      details: [
        'smooth auburn hair in two long plaits, each with a yellow bow at the end',
        'a long dress of old rose with long sleeves and cream cuffs',
        'a plain white pinafore over it, tied at the waist',
        'a small round white collar',
        'brown leather shoes',
      ],
      face: ['big green eyes', 'the round face and the rosy cheeks of a girl of nine', 'a small nose'],
      moves: { walk: 4 },
      mouths: ['a', 'e'],
      sheets: 1,
    },
    mother: {
      words:
        'It is a shepherd’s wife of about forty, straight and quick, with a warm firm face and brown eyes.',
      details: [
        'a white linen cap that covers the ears and is tied in a knot at the back, with a little brown hair at the forehead',
        'a plain long blue dress with long sleeves and cream cuffs',
        'a long cream apron with a square light blue patch sewn on it below the knee',
        'a cream band round the waist',
        'a white collar',
      ],
      face: ['brown eyes', 'the firm warm face of a woman of forty'],
      moves: { starts: 1, gives: 1 },
      moods: ['glad', 'sad'],
      mouths: ['a'],
      sheets: 1,
    },
    father: {
      words: 'It is an old shepherd of about sixty, lean and quiet, with a lined brown face and dark eyes.',
      details: [
        'grey hair and a short full grey beard',
        'a sleeveless waistcoat of cream sheepskin over a green linen shirt with long sleeves and cream cuffs',
        'a brown leather belt with a square brass buckle',
        'brown breeches and brown leather boots',
      ],
      face: ['dark eyes', 'the lined brown face of a man of sixty'],
      mouths: ['a'],
      sheets: 1,
    },
    horse: {
      bare: true,
      words: 'It is a big calm white horse with a long grey mane and a long grey tail.',
      details: [
        'a few pale round spots on the rump',
        'a dark green saddle blanket with one yellow stripe near its lower edge',
        'a brown leather saddle on it, with one girth',
        'a brown leather bridle with a brass ring',
        'long white hair over the dark hooves',
        'a soft pink-grey nose',
      ],
      moves: { walk: 4, grazes: 1 },
      sheets: 1,
    },
    knight: {
      bare: true,
      words:
        'It is St George, a young knight with a kind polite face, who sits on a big calm white horse with a grey mane and a grey tail.',
      details: [
        'the knight has smooth fair hair down to the collar, a bare head and a clean-shaven face',
        'plain steel armour on his shoulders, arms and legs, with a round steel plate on each elbow and each knee',
        'one plain smooth cream linen tabard, a brown belt with a brass buckle, and a small folded paper behind the belt',
        'one long wooden spear with a steel point and one small yellow pennant in his hand',
        'a dark green saddle blanket with one yellow stripe, a brown saddle and a brown bridle with a brass ring',
        'long white hair over the dark hooves of the horse',
      ],
      moves: { walk: 4, run: 4, points: 1 },
      sheets: 3,
    },
    princess: {
      bare: true,
      words:
        'It is a grey badger with a white lace curtain over his back and his head, so that only his face and his feet are seen.',
      details: [
        'a long white pointed face with one broad black stripe over the eye and a black nose',
        'a white lace curtain with a pattern of ferns that hangs over the back down to the ground, with a scalloped edge',
        'the same lace over the back of the head, down to the shoulders',
        'short dark feet with pale claws',
        'a short grey tail that looks out behind',
      ],
      moves: { walk: 4, sits: 1 },
      sheets: 1,
    },
    hen: {
      bare: true,
      words: 'It is a plump brown hen.',
      details: [
        'warm brown feathers, darker on the wings and the tail',
        'an orange-red comb and one wattle under the beak',
        'yellow legs and a yellow beak',
      ],
      moves: { walk: 4, pecks: 1 },
      sheets: 1,
    },
  },
};
