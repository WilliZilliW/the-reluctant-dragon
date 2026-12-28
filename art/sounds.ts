import { freesound, incompetech } from '../src/engine/core/recordings';
import type { SoundPlan } from '../src/engine/core/sound-plan';

/**
 * Every sound in the game is a recording of the real thing. `npm run sounds` makes the files, and docs/plan.md tells what is
 * heard where. `words` are for players who read what is heard, `like` is for the model that listens.
 */
export const plan: SoundPlan = {
  out: 'public/sounds',
  made: 'src/show/sounds.json',
  sounds: {
    // In the background.
    fire: {
      is: freesound('dev/418274', 'Fire_Wood_Crackle_Dry.WAV', '29chaza', 'CC0'),
      overlap: 2,
      words: 'the fire crackles',
      like: 'a small wood fire crackles in a fireplace',
    },
    larks: {
      is: freesound('eval/244357', 'skylark.wav', 'squashy555', 'CC0'),
      overlap: 2,
      words: 'a lark, very high up',
      like: 'a skylark sings high over a meadow',
    },
    crickets: {
      is: freesound('eval/202749', 'Soft, Chilled Crickets Field Recording', 'rayjensen', 'CC0'),
      overlap: 2,
      words: 'crickets',
      like: 'crickets chirping on a quiet summer night',
    },
    sparrows: {
      is: freesound('dev/30338', 'sparrows.wav', 'ERH', 'CC BY 3.0'),
      overlap: 2,
      words: 'sparrows',
      like: 'sparrows chirping in a garden',
    },
    hens: {
      is: freesound('eval/197103', 'Chickens & Hens', 'musicradiocreative', 'CC0'),
      overlap: 2,
      words: 'hens, all at once',
      like: 'hens clucking in a farmyard',
    },
    crowd: {
      is: freesound('dev/23640', 'Mensen op de achtergrond.001.wav', 'kupper', 'CC0'),
      overlap: 2,
      words: 'three parishes, talking',
      like: 'a crowd of people murmuring',
    },
    snoring: {
      is: freesound('dev/216368', 'Snoring.wav', 'RSilveira_88', 'CC BY 3.0'),
      cuts: [[0, 17.2]],
      overlap: 0.3,
      // A man snores here. Slower and lower he is as big as a barn.
      rate: 0.65,
      words: 'the dragon snores',
      like: 'slow deep snoring',
    },

    // Feet, one step at a time.
    grass: {
      is: freesound('dev/335176', 'Walking_Grass.wav', 'jorgepotter', 'CC0'),
      cuts: [
        [1.98, 2.36],
        [2.36, 2.9],
        [3.11, 3.45],
        [4.85, 5.31],
        [5.94, 6.3],
      ],
      like: 'a footstep in grass',
    },
    gravel: {
      is: freesound('dev/398778', 'footsteps - gravel 01.wav', 'Anthousai', 'CC0'),
      cuts: [
        [0.46, 0.82],
        [1.09, 1.7],
        [2.05, 2.6],
        [3.15, 3.78],
        [3.81, 4.33],
      ],
      like: 'a footstep on gravel',
    },
    flagstone: {
      is: freesound('dev/138058', 'walking_footsteps_tennis_shoes_tile_floor_4.wav', 'daboy291', 'CC0'),
      cuts: [
        [2.76, 3.42],
        [3.57, 3.95],
        [4.13, 4.64],
        [5.4, 5.78],
      ],
      like: 'a footstep on a stone floor',
    },
    hoof: {
      is: freesound('dev/362959', 'fly 4 horse steps_01.wav', 'gastonsaenz', 'CC0'),
      cuts: [
        [3.14, 3.5],
        [5.43, 5.75],
        [6.42, 6.66],
      ],
      like: 'the hoof of a horse on the ground',
    },

    // What happens.
    door: {
      is: freesound('eval/367052', 'Wooden door creaking', 'TheBuilder15', 'CC0'),
      cuts: [[0.04, 1.75]],
      fade: [0.01, 0.3],
      words: 'the door creaks',
      like: 'an old wooden door creaks',
    },
    lid: {
      is: freesound('dev/389685', 'Tea Pot Lid; Opening.wav', 'meggiepie', 'CC0'),
      words: 'the lid of a pot',
      like: 'the lid of a pot is lifted',
    },
    cloth: {
      is: freesound('dev/161415', 'cape-swoosh', 'CosmicEmbers', 'CC BY 3.0'),
      cuts: [[0.45, 1.45]],
      fade: [0.05, 0.4],
      lufs: -26,
      words: 'a rustle of cloth',
      like: 'a whoosh of cloth',
    },
    leaves: {
      is: freesound('dev/106130', 'leafpilehit.wav', 'j1987', 'CC0'),
      words: 'a dry rustle',
      like: 'dry leaves rustle',
    },
    splash: {
      is: freesound('dev/269009', 'water splash 4.wav', 'lwdickens', 'CC0'),
      words: 'a splash',
      like: 'something is dipped into a bucket of water',
    },
    eating: {
      is: freesound('dev/382673', 'Wet Sloppy Eating.wav', 'bbrocer', 'CC0'),
      cuts: [[0.06, 3.15]],
      words: 'somebody large eats politely',
      like: 'somebody eats soup noisily',
    },
    slate: {
      is: freesound('dev/377833', 'writing-chalk-long-01.wav', 'newagesoup', 'CC BY 3.0'),
      words: 'a claw on a slate',
      like: 'chalk writes on a blackboard',
    },
    sneeze: {
      is: freesound('dev/130979', 'Sneeze AC 1.wav', 'oldedgar', 'CC0'),
      words: 'a very large sneeze',
      like: 'a man sneezes loudly',
    },
    giggles: {
      is: freesound('dev/389640', 'Human_Male_Laughing_1.wav', 'SilentStrikeZ', 'CC0'),
      cuts: [
        [0.8, 3],
        [4.48, 6],
      ],
      fade: [0.02, 0.3],
      words: 'the hill giggles',
      like: 'a man giggles because he is tickled',
    },
    tss: {
      is: freesound('dev/274309', 'Match extinguish-2.wav', 'SophronsineSoundDesign', 'CC BY 3.0'),
      words: 'tss',
      like: 'a burning match goes out in water with a hiss',
    },
    flare: {
      is: freesound('dev/244926', 'fire-whoosh.wav', 'hnhnh', 'CC0'),
      cuts: [[0, 2.4]],
      fade: [0.004, 0.8],
      words: 'the straw flares up',
      like: 'a fire suddenly flares up',
    },
    bell: {
      is: freesound('eval/76405', 'Old Church Bell.wav', 'dsp9000', 'CC0'),
      like: 'one stroke of a large church bell',
    },
    tock: {
      is: freesound('dev/233093', 'Chicken - Buck - 96kHz.wav', 'JarredGibb', 'CC0'),
      cuts: [[0.28, 0.7]],
      words: 'tock',
      like: 'a hen clucks once',
    },
    munch: {
      is: freesound('dev/365138', 'Horse Eating', 'gibarroule', 'CC0'),
      cuts: [[4.7, 7.9]],
      fade: [0.05, 0.4],
      words: 'a horse with his mouth full',
      like: 'a horse chews grass',
    },
    snort: {
      is: freesound('dev/397236', 'Horse Snort.wav', 'black_trillium', 'CC0'),
      cuts: [[0.38, 1.05]],
      words: 'a snort',
      like: 'a horse snorts',
    },
    baa: {
      is: freesound('dev/360455', 'sheep bleats 01 160830_0957.wav', 'klankbeeld', 'CC BY 3.0'),
      words: 'a sheep',
      like: 'a sheep bleats',
    },
    gallop: {
      is: freesound('dev/175356', 'Horse Galloping.wav', 'Max_Headroom', 'CC0'),
      cuts: [[0.5, 3.25]],
      fade: [0.15, 0.6],
      words: 'hoofs, very fast',
      like: 'a horse gallops',
    },
    roar: {
      is: freesound('dev/410343', 'Roar.wav', 'waxsocks', 'CC0'),
      cuts: [[1.25, 4]],
      fade: [0.03, 0.6],
      words: 'something very like a roar',
      like: 'a huge animal roars',
    },
    ooh: {
      is: freesound('eval/264376', 'small crowd gasp shock surprise', 'HowardV', 'CC0'),
      cuts: [[0, 2.9]],
      fade: [0.01, 0.9],
      words: 'everybody gasps',
      like: 'a crowd of people gasps in surprise',
    },
    hurrah: {
      is: freesound('dev/403057', 'hooray.wav', 'Vesperia94', 'CC0'),
      words: 'everybody cheers',
      like: 'an excited crowd shouts hooray',
    },
    applause: {
      is: freesound('eval/360620', 'Crowd Cheering and Applause', 'Ev-Dawg', 'CC0'),
      cuts: [[0, 4.4]],
      fade: [0.05, 1.5],
      words: 'cheers and clapping',
      like: 'a crowd outdoors claps and cheers',
    },
    falls: {
      is: freesound('dev/187136', 'BodyFall.wav', '000600', 'CC0'),
      words: 'a heavy thump',
      like: 'something heavy falls on the ground',
    },
    owl: {
      is: freesound('eval/415153', 'Owl Hooting.mp3', 'howebzar', 'CC0'),
      words: 'an owl',
      like: 'an owl hoots at night',
    },
    window: {
      is: freesound('eval/368094', 'Door Open and Close With a Creak', 'ahubbar1', 'CC0'),
      cuts: [[2, 4.1]],
      fade: [0.05, 0.06],
      words: 'a shutter opens',
      like: 'a wooden shutter opens with a creak',
    },
  },
  music: {
    // One tune for the three of them. It rests twice, so it falls into three parts, each with an end of its own.
    tale: {
      is: incompetech('Midnight Tale'),
      beat: 73,
      cuts: [[0, 52.4]],
      fade: [0.01, 0.4],
      words: 'a lute and a guitar, calm',
      like: 'calm music on a lute and an acoustic guitar',
    },
    hill: {
      is: incompetech('Midnight Tale'),
      beat: 73,
      cuts: [[52.45, 104.4]],
      fade: [0.01, 0.4],
      words: 'the lute and the guitar again',
      like: 'calm music on a lute and an acoustic guitar',
    },
    home: {
      is: incompetech('Midnight Tale'),
      beat: 73,
      cuts: [[104.4, 156]],
      fade: [0.01, 1],
      words: 'the lute and the guitar, as at the beginning',
      like: 'calm music on a lute and an acoustic guitar',
    },
    street: {
      is: incompetech('Village Consort'),
      beat: 95,
      cuts: [[0, 70.7]],
      fade: [0.01, 5],
      words: 'recorders, a guitar and drums, cheerful',
      like: 'cheerful medieval music with recorders and drums',
    },
    // A round of the fight each, and the last one has the end of the tune.
    'round-one': {
      is: incompetech('The Britons'),
      beat: 180,
      cuts: [[0, 48]],
      fade: [0.01, 1],
      words: 'a lute and a drum, very brave',
      like: 'lively medieval tavern music with a lute and drums',
    },
    'round-two': {
      is: incompetech('The Britons'),
      beat: 180,
      cuts: [[48, 117.3]],
      fade: [0.01, 1],
      words: 'a lute and a drum, very brave',
      like: 'lively medieval tavern music with a lute and drums',
    },
    'round-three': {
      is: incompetech('The Britons'),
      beat: 180,
      cuts: [[213.3, 306]],
      fade: [0.01, 1],
      words: 'a lute and a drum, very brave',
      like: 'lively medieval tavern music with a lute and drums',
    },
  },
};
