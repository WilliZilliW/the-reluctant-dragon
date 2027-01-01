import type { ArtPlan, Side } from '../src/engine/view/art-plan';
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
  crowdBehind,
  crowdSits,
  crowdStands,
  curl,
  hatsInTheAir,
  haze,
  hisHat,
  pieOnStone,
  readyHeap,
  smoke,
  smokeNear,
  spear,
  spot,
  strawHeap,
  theirHats,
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

/** Whoever is on more than one page has the same words on each. Red is kept for the flannel, so the rugs are told as well. */
const CROWD = {
  olive: 'a young man with brown hair, an olive green shirt',
  violet: 'a woman with a cream headcloth, a violet dress and a cream apron',
  farmer: 'a man with grey hair, a blue shirt and a fawn waistcoat',
  parson: 'an old parson with grey hair, a short grey beard and a long black coat with a small white collar',
  ochre: 'a woman with a cream headcloth, an ochre dress and a cream apron',
  green: 'a young man with a brown cap, a green shirt and brown breeches',
  boy: 'a small boy with a blue cap, a brown shirt with a white collar, brown knee breeches and pale stockings',
  girl: 'a small girl with a cream headcloth and a light blue dress',
  strawRug: 'a straw-coloured rug with brown stripes',
  blueRug: 'a pale blue rug with cream stripes',
};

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
/** What is not seen from behind. */
const FRONT: Side[] = ['side', 'front', 'other'];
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
          words: `eight village people of about the year 1500 who sit on three striped rugs in the grass and look to the right, calm and expectant. Behind, on ${CROWD.strawRug}, ${CROWD.olive} and a green cap, and ${CROWD.violet}. In the middle, on ${CROWD.blueRug}, ${CROWD.farmer}, and ${CROWD.parson}, who holds small brass field glasses before his eyes with both hands. In front, on ${CROWD.strawRug}, ${CROWD.ochre}, ${CROWD.green}, ${CROWD.boy}, and ${CROWD.girl}. A white sheep with a dark face lies in the grass behind the two children, and beside the girl stands a wicker basket`,
          paint: [crowdSits],
          foot: 900,
          enlarged: 2.1,
          alone: true,
        },
        'their hats': {
          words:
            'a yellow straw hat with a round crown, and a round black felt hat with a dark band, both seen from the side',
          paint: [theirHats],
          foot: 901,
          enlarged: 2.3,
        },
        'his hat': {
          words: 'a yellow straw hat with a round crown and a brown band, seen from the side',
          paint: [hisHat],
          foot: 901,
          enlarged: 2.3,
          alone: true,
        },
        'crowd behind': {
          words: `four village people of about the year 1500 who stand on two striped rugs, cheer and look to the right with open mouths. Behind, on ${CROWD.strawRug}, ${CROWD.olive} and brown breeches, and ${CROWD.violet}, both with their arms in the air. In front, on ${CROWD.blueRug}, ${CROWD.farmer}, with one arm in the air, and ${CROWD.parson}, who wears a yellow straw hat and claps his hands. Beside them a white sheep with a dark face lies in the grass`,
          paint: [crowdBehind],
          foot: 899,
          enlarged: 1.8,
          alone: true,
        },
        'crowd up': {
          words: `four village people of about the year 1500 who stand on ${CROWD.strawRug}, cheer and look to the right with open mouths: ${CROWD.ochre}, who claps her hands, ${CROWD.green}, ${CROWD.boy}, and ${CROWD.girl}, both with their arms in the air. Beside the girl stands a wicker basket`,
          paint: [crowdStands],
          foot: 900,
          enlarged: 1.7,
          alone: true,
        },
        'hats in the air': {
          words: 'a green felt hat and a black felt hat that fly high in the air',
          paint: [hatsInTheAir],
          // In front of the smoke, and behind everybody.
          foot: 1,
          enlarged: 2.3,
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
          enlarged: 8,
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
          enlarged: 4,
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
            'a wooden box with bars and a brass padlock in the dark stable, and in it a sleeping badger with plain grey fur on his round back, and a white face with one broad black stripe over each shut eye',
          paint: [badgerBox],
          enlarged: 4,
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
            'crumbs, two empty plates, a crumpled dark green felt hat and a sleeping dark brown hen on the cloth of the table, all of it dim and bluish in the dark of the night, as dark as the wall behind it',
          paint: [leftOver],
          // The linen and the hat were lit by a lamp that is not there.
          keep: 0.8,
          enlarged: 4,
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
  feelings: {
    hungry:
      'still half asleep and hungry: the large nearer eye is shut under its heavy lid, and only the farther eye is open and looks out',
  },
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
        'two long pointed ears, blue outside and pale pink inside, laid back over the neck',
        'one row of ochre-yellow pointed plates from the nape over the neck and the back to the end of the tail',
        'a tail that ends in one yellow spike',
        'big soft paws, each with three pale claws',
      ],
      face: [
        'big amber eyes',
        'one small white tooth at the edge of the upper lip',
        'tender green under the chin',
      ],
      // His nods, his fright and his laughter are the painted head, held in other ways (see src/show/looks.ts).
      moves: { 'red-rest': 1, 'red-stands': 1, 'red-rears': 1, 'red-sleeps': 1 },
      moods: ['glad', 'hungry', 'afraid', 'sad'],
      mouths: ['a', 'e'],
      each: 1,
      wide: true,
      dressed: {
        'red-rest': {
          over: 'rest',
          words:
            'a piece of thick bright red flannel, wound four times round the lower part of the neck, with one short end that hangs over the back',
          also: ['red-stands', 'red-rears', 'red-sleeps'],
        },
      },
    },
    // With his head, because that lies before the neck here. Painted beside the finished one (see paintings/notes.md).
    bowing: {
      bare: true,
      words:
        'It is a very large, old, gentle, wingless dragon of the fairy tales, who bows deeply and politely. His chest is low and his forelegs are stretched out ahead, and he presses his long snout down against his chest, so that we see his forehead from above.',
      details: [
        'scales from the snout to the tail, deep blue on the back, the sides, the legs and the head, turning into tender green on the throat and the belly',
        'two long pointed ears, blue outside and pale pink inside',
        'one row of ochre-yellow pointed plates from the nape over the neck and the back to the end of the tail',
        'a tail that ends in one yellow spike',
        'big soft paws, each with three pale claws',
        'a piece of thick bright red flannel, wound four times round the lower part of the neck, with one short end that hangs over the back',
      ],
      face: ['big amber eyes, half shut'],
      each: 1,
    },
    george: {
      words:
        'It is St George, a young knight of about twenty-five, slim and polite, with a kind, a little tired face, clean-shaven.',
      details: [
        'smooth fair hair, combed back from the forehead, that falls down to the collar behind the ears',
        'plain grey steel armour on the shoulders, the arms and the whole legs from the hips down to the ankles, with a round steel plate on each elbow',
        { words: 'a round steel plate on each knee', seen: FRONT },
        'a steel collar round the neck',
        'a cream linen tabard, down to the middle of the thighs, open at the sides',
        'a brown leather belt',
        { words: 'one square brass buckle', seen: FRONT },
        {
          words: 'a small folded paper with writing that sticks up behind the belt on his right side',
          seen: FRONT,
        },
        'a broad brown leather cuff at each wrist, and bare hands',
        'low brown leather boots that end at the ankle, under the grey steel of the shins',
      ],
      face: ['blue eyes'],
      moves: { bows: 1, starts: 1, sits: 1 },
      moods: ['afraid', 'glad', 'sad'],
      mouths: ['a', 'e'],
      each: 2,
    },
    innkeeper: {
      words:
        'It is an innkeeper of about fifty, short and very round, with a big belly, a double chin and red cheeks.',
      details: [
        'a bald smooth head with one ring of brown curls round the back of it, from ear to ear',
        'a rust-brown shirt with a round collar',
        'sleeves rolled up over the elbows, and bare forearms',
        { words: 'a white apron over the belly, down to the hem of the shirt', seen: FRONT },
        'a cream ribbon round the waist',
        { words: 'the bow of that ribbon', seen: ['back'] },
        'grey-brown breeches',
        'high dark brown leather boots',
      ],
      face: ['brown eyes', 'a round nose'],
      moods: ['afraid', 'cross'],
      mouths: ['a'],
      each: 2,
    },
    charlotte: {
      words: 'It is Charlotte, a lively girl of nine with a round face and rosy cheeks.',
      details: [
        'smooth auburn hair with a parting in the middle',
        {
          words:
            'two long auburn plaits that hang down over the shoulders to the waist, each with one yellow bow at its end',
          seen: FRONT,
        },
        'a broad round cream collar',
        'a long dress of old rose with long sleeves, each with one cream cuff',
        { words: 'a white pinafore with a bib', seen: FRONT },
        'a cream band round the waist',
        { words: 'the bow of that band', seen: ['back'] },
        'cream stockings',
        'brown leather shoes',
      ],
      face: ['big green eyes'],
      moves: { walk: 4 },
      mouths: ['a', 'e'],
      each: 2,
    },
    // For the bell rope. The finished Boy and Charlotte go to the painter beside the drawing (see paintings/notes.md).
    shoulders: {
      pale: true,
      words:
        'It is two children: Charlotte, a lively girl of nine, sits on the shoulders of a boy of ten years, who stands on the ground and holds her by both ankles. Her left fist is high in the air, and her right hand is in his hair.',
      details: [
        'her smooth auburn hair with a parting in the middle, and two long auburn plaits, each with one yellow bow at its end',
        'her broad round cream collar, and her dress of old rose with long sleeves and cream cuffs, that ends at her knees',
        'her white pinafore with a cream band, her cream stockings and her brown leather shoes',
        'his thick untidy mop of straw-coloured hair',
        'his loose smock of dull ochre-brown linen, with long sleeves and cream cuffs, that ends a hand above the knee',
        'one large patch pocket on the front of his smock, with a dark green book that looks out of it',
        'his dark olive-grey breeches, grey stockings and warm brown ankle-high leather boots with brown laces',
      ],
      face: ['the big green eyes of the girl', 'the freckles and the brown eyes of the boy'],
      each: 1,
    },
    mother: {
      words:
        'It is a shepherd’s wife of about fifty, sturdy and quick, the mother of a boy, with a warm firm motherly face, full cheeks and laughing lines beside the eyes.',
      details: [
        'a white linen cap that covers the ears and is tied in a small knot at the nape',
        {
          words: 'a little brown hair that is going grey, at the forehead under the edge of the cap',
          seen: FRONT,
        },
        'a broad round white collar',
        'a long blue dress down to the shoes, with long sleeves, each with one cream cuff',
        { words: 'a long cream apron with a bib', seen: FRONT },
        { words: 'one square light blue patch on the apron below the knee', seen: FRONT },
        'a cream band round the waist',
        'brown leather shoes',
      ],
      face: ['brown eyes'],
      moves: { starts: 1, gives: 1 },
      moods: ['glad', 'sad'],
      mouths: ['a'],
      each: 3,
    },
    father: {
      words:
        'It is a shepherd of about fifty, lean and quiet, with a calm, kind, sunburnt face, a little amused.',
      details: [
        'short brown hair that is going grey',
        'a short full beard, brown and grey',
        'a sleeveless waistcoat of cream sheepskin that is open in front',
        'a green linen tunic with a round collar, that hangs under the belt in soft folds over the breeches, half-way to the knees',
        'long green sleeves, each with one cream cuff',
        'a brown leather belt',
        { words: 'one square brass buckle', seen: FRONT },
        'brown breeches',
        'high dark brown leather boots',
      ],
      face: ['dark eyes'],
      mouths: ['a'],
      each: 2,
    },
    horse: {
      bare: true,
      pale: true,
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
      each: 2,
      flock: 'a group of equal white horses',
      wide: true,
    },
    knight: {
      bare: true,
      pale: true,
      made: 'living skin and horsehair, polished steel, linen and leather',
      words:
        'It is St George, a young knight with a kind polite face, who sits on a big calm white horse with a long grey mane and a long grey tail.',
      details: [
        'smooth fair hair of the knight, combed back and down to the collar, and a clean-shaven face with blue eyes',
        'plain grey steel armour on his shoulders, his arms and his whole legs from the hips down to the ankles, with a round steel plate on each elbow and each knee',
        'a cream linen tabard, a brown leather belt with a brass buckle, and a small folded paper behind the belt',
        'brown leather cuffs, and low brown leather boots that end at the ankle, under the grey steel of the shins',
        'one long wooden spear with a steel point and one small yellow pennant in his hand',
        'a dark green saddle blanket with one yellow stripe, a brown saddle and a brown bridle with a brass ring',
        'long white hair over the dark hooves of the horse',
      ],
      face: ['blue eyes'],
      headOf: 'george',
      moves: { run: 4, points: 1 },
      moods: ['afraid'],
      mouths: ['a', 'e'],
      each: 2,
      flock: 'a group of equal knights on equal white horses',
      wide: true,
    },
    princess: {
      bare: true,
      pale: true,
      made: 'short rough fur, and thin old lace in soft folds',
      words:
        'It is a grey badger, a long low animal who stands on all four short legs, with his back level and his belly close to the ground. A white lace curtain lies over his back and his head and hangs down to the ground on both sides and behind. In front it is open, so that his face, his grey chest and his forelegs are seen.',
      details: [
        'a long white pointed face with one broad black stripe over each eye and a black nose',
        'a white lace curtain with a pattern of ferns that hangs over the back down to the ground, with a scalloped edge',
        'the same lace over the back of the head, down to the shoulders',
        'short dark feet with pale claws',
        'a short grey tail that looks out behind',
      ],
      moves: { walk: 4, sits: 1 },
      each: 6,
    },
    hen: {
      bare: true,
      made: 'soft layered feathers, and thin scaly legs',
      words: 'It is a plump brown hen.',
      details: [
        'warm brown feathers, darker on the wings and the tail',
        'an orange-red comb and one wattle under the beak',
        'yellow legs and a yellow beak',
      ],
      moves: { walk: 4, pecks: 1 },
      each: 3,
      flock: 'a flock of equal hens',
    },
  },
};
