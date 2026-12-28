import type { ArtPlan } from '../src/engine/view/art-plan';
import {
  cottageAt,
  flagsOutside,
  kitchenSmoke,
  petticoat,
  twoOutside,
  wetBracken,
} from '../src/show/drawn/cottage';
import { bank, downsByDay, downsInTheEvening, downsInTheMorning, pot } from '../src/show/drawn/downs';
import {
  crowdSits,
  crowdStands,
  haze,
  pieOnStone,
  readyHeap,
  smoke,
  spear,
  spot,
  strawHeap,
} from '../src/show/drawn/hill';
import { itemPlans } from '../src/show/drawn/things';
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
 * Everything that is painted for this game. The words are chosen with what the first paintings taught.
 * `face` is told with every expression as well: what is not told there gets lost there.
 */
const HILL =
  'On the left, far below, a small village with a church tower in a wide vale, thin smoke rising straight up from every chimney, white roads, orchards. A thatched cottage at the left edge. Left of the middle a big old flat slab of grey sarsen stone, rough and crooked, with lichen on it. On the left one narrow path of white chalk comes down from the cottage and joins another one from the lower left corner, beside a signpost of bare smooth wood, and both lose themselves in the grass in the middle. On the right a natural dark cave in a broken bank of white chalk with grass hanging over it, and pointed dark junipers. In front of the cave and in the whole lower right corner is unbroken short grass. In front white clover grows wild in loose clumps in the short grass and thins out to all sides. The top of the hill is bare grass against the sky, quiet and deserted.';
const STREET =
  'The street of a small village in the south of England about the year 1500. On the left the square flint tower of a church with battlements, and a low churchyard wall before it. In the open arch of the tower a large bronze bell is seen. A bell rope comes out of the tower over a wooden arm and hangs beside the tower, tied up in a loop. In the middle the long front of an old half-timbered inn: oak timbers, warm cream plaster, a tiled roof, three small lattice windows on the upper floor, one large lattice window beside the door on the ground floor with an empty window box under it, and a wooden sign with a mug on it. On the right a small stable of boards with a tiled roof, dark inside, with the lower half of its door shut. In front of it a long stone trough full of water, and beside it a heap of golden straw. Behind the stable a white road leads up a green hill to a small thatched cottage. The road in front is trodden pale earth with stones in it, wide and empty.';
/** Home, as it is at any hour. */
const ROOM =
  'One low room in a thatched cottage in the south of England about the year 1500, seen from inside, with walls of old warm lime plaster between oak timbers, heavy oak beams under the roof and a floor of worn flagstones with a round rag mat. From left to right: a shut door of oak planks with iron hinges; a small bookshelf on the wall, with old brown books on the left half and coloured books on the right half; a wooden bed with a patchwork quilt; an oak table under a window with four panes; a clothes line with two wooden pegs on the wall; a large stone hearth with an oak beam, a black iron kettle on a hook over the fire, a jug and a plate on the mantelpiece, and an old brown felt hat on a hook; and a door of oak planks whose upper half stands open, so that one sees the hill outside.';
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
// Where they are has to be said: two painters put a second flock on the hill as long as it was not.
const FLOCK =
  'The only animals are eight sheep, that lie close together in a ring on the left, in the grass between the cottage and the slab of stone, and look up the hill to the right.';

export const plan: ArtPlan = {
  folder: 'art/full',
  out: 'public/art/full',
  cut: 'src/show/full.json',
  style:
    'a richly finished English storybook watercolour of about 1900: fine sepia pen lines and hatching under many glowing transparent layers of colour, soft edges in the distance, visible paper grain and brush marks, painted up to the edges',
  light: 'warm low golden light of the setting sun from the left, long soft violet shadows, mist in the vale',
  // Nobody has this green. On the cream that it was at first, lace, aprons and a white horse were cut away with the paper.
  paper: '#c3d29a',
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
        ready: HEAPED,
        spear: SPEAR,
      },
    },
    'downs-day': {
      words: `The chalk Downs in the south of England on a bright afternoon in early summer, about the year 1500. ${HILL} ${FLOCK} A blue sky with soft white clouds and a few rooks.`,
      light: 'warm clear light of an afternoon in June from the left, soft shadows, blue haze over the vale',
      draw: downsByDay(),
      things: {
        spot: { words: 'a small black burnt spot in the grass with a few scorched blades', paint: [spot] },
        straw: { words: 'a heap of dry golden straw in the grass', paint: [strawHeap] },
        ready: HEAPED,
        spear: SPEAR,
      },
    },
    'downs-morning': {
      words: `The chalk Downs in the south of England early on a perfectly clear morning, about the year 1500. ${HILL} The sky is wide, pale and clear, with one thin cloud. Dew in the grass.`,
      light:
        'cool clear light of the early morning from the left, long light shadows, everything sharp to the horizon',
      draw: downsInTheMorning(),
      // In the first round he is still inside.
      layers: [{ id: 'bank', paint: [bank], foot: 712 }],
      things: {
        ready: HEAPED,
        crowd: {
          words:
            'village people of about the year 1500 who sit on three striped rugs in the grass and look to the right: three with a cap, a cream headcloth and a straw hat behind, then one with a straw hat and the parson in black with a round black hat, then two with a cream headcloth and a brown cap in front, a wicker basket, and one sheep that sits among them',
          paint: [crowdSits],
        },
        'crowd up': {
          words:
            'village people of about the year 1500 who stand on three striped rugs, cheer with both arms in the air and look to the right: three behind, then one with a straw hat and the parson in black, then two in front, a wicker basket, one sheep that sits among them, and two hats that fly in the air',
          paint: [crowdStands],
        },
        smoke: {
          words:
            'a great bank of thick soft white smoke that rolls down the hill and hides the whole vale, and rises from a dark smouldering heap of straw and leaves on the right',
          paint: [smoke],
        },
        haze: {
          words:
            'long thin veils of white smoke over the vale, and a burnt-out dark heap on the right with one thin curl of smoke',
          paint: [haze],
        },
        pie: {
          words: 'a small round golden pie with a bite out of it on the grey stone',
          paint: [pieOnStone],
        },
      },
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
        flags: {
          words:
            'a string of nine tiny three-cornered flags in yellow, cream, green and blue outside the window, far away on the hill',
          paint: [flagsOutside],
        },
        two: {
          words:
            'far away on the hill outside the window, very small, a long blue dragon who lies in the grass and a knight in steel who sits beside him',
          paint: [twoOutside],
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
            'a white lace curtain with a pattern of ferns, that hangs behind the panes of the large window',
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
  items: itemPlans,
  films: {
    boy: {
      words:
        'It is a boy of ten years, a shepherd’s son of long ago: slim, with a friendly thoughtful face, rosy cheeks and brown eyes. His thick tousled straw-coloured hair stands up at the crown.',
      details: [
        'straw-yellow tousled hair that stands up in three tufts at the crown, and covers the upper half of the ears',
        'a loose smock of ochre-brown linen that reaches to the knees',
        'rows of fine brown zigzag stitches across the chest of the smock, and two short rows between his shoulders behind',
        'one broad round cream collar on the smock',
        'one narrow cream cuff at the end of each long sleeve',
        'one large square patch pocket with a button on the front of the smock over his right hip, and the top of a dark green book looks out of it',
        'the back of the smock is plain cloth without a pocket',
        'dark brown breeches that end under the knee',
        'thick grey ribbed stockings',
        'heavy brown leather boots with laces',
      ],
      face: [
        'brown freckles over the nose and the cheeks',
        'brown eyes',
        'the smooth rosy cheeks of a boy of ten',
        'a small round nose',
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
