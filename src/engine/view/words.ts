/**
 * Every word that the engine itself puts on the screen. A game changes those it wants to say in its own way, and all of
 * them in another language. What stands in braces is replaced, in the way that `core/phrase.ts` tells.
 */
export const WORDS = {
  // Beside the cursor
  useOn: 'Use {item} on: {on}',
  giveTo: 'Give {item} to: {on}',
  lookAt: 'Look at {item}',
  putIn: 'Put {item} in: {on}',
  takeOut: 'Take {item}',
  /** Something out of `verbs`, and what it is done to. */
  verbOn: '{verb}: {on}',
  /** The sensible thing, where a menu shows it and the hotspot has no word of its own for it. */
  sensible: 'Use',
  look: 'Look at',
  /** The name the first times, while the player may not know that the right button does something too. */
  alsoRight: '{on} (right button: {verb})',
  /** The same for a finger. */
  alsoHold: '{on} (press long: {verb})',
  goOn: 'Go on',
  loading: 'Loading',
  slowLoading: 'Loading. The connection is slow',

  // The bar and the buttons
  carried: 'Carried things',
  /** Something of which there are several. */
  amount: '{item}, {count}',
  moreBefore: 'Earlier things',
  moreAfter: 'More things',
  whatToDo: 'What to do',
  empty: 'Empty',
  back: 'Step back',
  /** Another hero. */
  become: 'Be {name}',
  reveal: 'Show what can be touched ({key})',
  journal: 'Journal',
  hints: 'Hints',
  journalAndHints: '{journal} and hints ({key})',
  notes: 'What you know',
  notesButton: '{notes} ({key})',
  settingsButton: 'Settings (Esc)',
  lookButton: 'Look: {look} ({key})',
  lookFailed: '{look}: could not be loaded',

  // While something is shown
  skipScene: 'Skip all this',
  /** After the first press of Escape. */
  skipAgain: 'Esc once more skips all this',

  // In a conversation, besides the answers
  askAbout: 'Ask about',
  showThem: 'Show',

  // What has been found out
  newNote: 'You know now: {notes}',
  /** Above the notes, when something can follow from two of them. */
  putTogether: 'Choose two that belong together.',
  andWhat: '{note}, and what else?',
  nothingFollows: 'Nothing follows from these two.',
  signs: 'Signs',
  signsHelp: 'Write below a sign what you think it means.',
  signGuessed: '{sign}, perhaps “{guess}”',
  signKnown: '{sign}: {means}',
  guessOf: 'What does it mean: {sign}',

  // Pages
  close: 'Close',
  settings: 'Settings',
  start: 'Start',
  goOnFromSave: 'Continue',
  /** Above the levels, in a game that has some. */
  levels: 'A new game',
  sureToStart: 'Really? The saved game will be lost.',
  loadingPart: 'Loading {part} %',
  loadingFailed: 'The pictures could not be loaded. Please reload the page.',
  readAgain: 'Read again what was said',
  toDo: 'To do',
  done: 'Done: {text}',
  firstHint: 'Give me a hint',
  nextHint: 'A little more',
  answer: 'Tell me the answer',
  page: 'Page {page} of {pages}',
  nextPage: 'Next page',
  lastPage: 'Page before',
  putAway: 'Put it away',
  before: 'What has happened',
  rewards: 'Rewards: {count} of {all}',
  newReward: 'You earned: {title}',
  /** One that nobody knows of yet. */
  secret: 'A secret',

  // Writing what to do. Words that mean the same have a line between them
  write: 'What do you do?',
  typeLook: 'look at|look|examine|inspect|read|check|search|describe',
  typeTake: 'take|get|grab|pick up|steal|collect',
  typeGo: 'go to|go|walk to|walk|run|enter|leave|climb|climb up|climb down',
  typeUse: 'use|give|put|place|insert|throw|show|combine|join|tie|attach|connect|hit|cut|fill',
  typeAct:
    'open|close|shut|push|pull|press|turn|turn on|turn off|move|lift|knock|touch|start|stop|light|talk to|talk|speak to|speak|ask|greet|wake',
  typeSkip:
    'a|an|the|to|at|on|in|into|onto|with|of|from|and|out|under|behind|over|around|up|down|please|i|my|some|it|this|that|want|would|like|then',
  unknown: 'Nobody here knows what “{word}” is.',
  whichOne: 'Which one: {things}?',
  notThat: '{thing}: not like that.',
  holding: '{item}: use it on what?',
  around: 'Here: {things}.',

  // Puzzles
  leavePuzzle: 'Leave it as it is',
  passPuzzle: 'Go on without solving it',
  puzzleSolved: 'Solved',
  /** For those who can not see it: something that turns, and one step of it there and back. */
  dial: 'Dial {number}',
  turnOn: '{dial}: next',
  turnBack: '{dial}: before',
  place: 'Place {number}',
  looseHere: 'Loose',
  turned: 'turned {turn} of {turns}',
  fits: 'It fits',
  turnIt: 'Turn it',
  writeIt: 'That is it',
  lookUp: 'Look it up',
  gap: 'Gap {number}',
  gapIs: '{gap}: {word}',
  emptyGap: 'empty',
  takeOutWord: 'Take it out',
  notYet: 'Something in it is not right yet.',
  fewWrong: '{count|one=One of them is wrong.|other=No more than # of them are wrong.}',
  noWords: 'You do not know anything yet that belongs here.',
  played: 'Played: {keys}',
  playAnew: 'Begin anew',
  playAgain: 'Hear it again',
  now: 'Now',
  hits: '{count} of {all}',

  // Saved games
  theGame: 'The game',
  saves: 'Saved games',
  slot: 'Place {number}',
  freeSlot: 'Free',
  save: 'Save here',
  open: 'Open',
  erase: 'Erase',
  sure: 'Really?',
  toFile: 'Save as a file',
  fromFile: 'Open a file',
  notAGame: 'This file is not a saved game of this game.',
  cannotSave: 'This browser does not let the game save itself. Save it as a file before you close the page.',
  cannotSaveHere: 'There is no room for it in this browser. Erase another one, or save it as a file.',
  toTitle: 'To the beginning',
  /** The last page, if the game has one. */
  theEnd: 'The End',
  stay: 'Stay here for a while',
  credits: 'Who made this',

  // A version that others try out
  /** On the opening screen. */
  recordTold:
    'This is a test version. What you do is written down on this computer only, and sent nowhere. In the settings you can save it as a file and send it to the makers, if you want to.',
  record: 'For the makers',
  recordHelp:
    'The file tells what you did in the game and when, and what you write here. Nothing in it tells who you are.',
  remark: 'What was good, bad or unclear?',
  recordFile: 'Save for the makers',
  recordErase: 'Erase what is written down',

  // Settings
  language: 'Language',
  forText: 'Text',
  forSound: 'Sound',
  forPicture: 'Picture',
  forHands: 'Playing',
  soft: 'Gentler scares',
  softHelp: 'Sudden sounds and pictures come slowly instead. Nothing is left out.',
  subtitles: 'Write what is said',
  subtitlesHelp: 'Also when it is heard.',
  captions: 'Describe sounds',
  captionsHelp: 'Shows important sounds as text.',
  autoText: 'Text goes on by itself',
  autoTextHelp: 'After time enough to read it. A click anywhere is faster.',
  textTime: 'It stays',
  timeNormal: 'Normally',
  timeLong: 'Longer',
  timeLonger: 'Much longer',
  textBack: 'Dark behind text',
  textBackHelp: 'Also where the picture shines through now.',
  stillCamera: 'Still picture',
  stillCameraHelp: 'No camera movement, no shaking and no flickering grain.',
  plainText: 'Plain letters',
  plainTextHelp: 'Handwriting is shown in an ordinary typeface.',
  systemCursor: 'Normal cursor',
  systemCursorHelp: 'Uses the cursor of your computer.',
  textSize: 'Text size',
  textNormal: 'Normal',
  textLarge: 'Large',
  textLarger: 'Larger',
  textLargest: 'Largest',
  volume: 'Volume',
  ambience: 'Background',
  effects: 'Sounds',
  music: 'Music',
  speech: 'Voices',
  noHurry: 'No hurry',
  noHurryHelp: 'Nothing has to be done or answered in time.',
  touchNames: 'First touch shows the name',
  touchNamesHelp: 'With a finger. The second touch does something.',
  fingerFirst: 'The first touch tells what a thing is, the second does something with it.',
  fingerHelp: 'Slide a finger over the picture to see what is there. Press long for more.',
  turnPhone: 'The picture is larger if you turn your phone.',
  padHelp:
    'Gamepad: {does} does it, {back} goes back, {other} tells more, {reveal} shows what can be touched.',
  fullscreen: 'Whole screen',
  keys: 'Keys',
  key_reveal: 'What can be touched',
  key_journal: 'Journal',
  key_notes: 'What you know',
  key_look: 'Another look',
  key_settings: 'Settings',
  key_write: 'Write what to do',
  key_next: 'Next thing',
  key_previous: 'Previous thing',
  key_fullscreen: 'Whole screen',
  pressKey: 'Press a key',
  keyTaken: 'That one always does the same',
};

export type Words = { [Word in keyof typeof WORDS]: string };
