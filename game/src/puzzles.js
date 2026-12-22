// Puzzle state and rules for The Tidal Archive.
// Three locks chain through the room: power reveals a code hidden in plain
// sight, the code springs a drawer, the drawer's crank wakes the clock, and
// the clock gives up the brass key. The dial lock answers to the bookshelf.

export const SYMBOLS = ['moon', 'shell', 'bell', 'wave', 'star', 'key'];
export const DIAL_ANSWER = ['moon', 'shell', 'bell'];
export const KEYPAD_CODE = '742';
export const TIDE_SECONDS = 12 * 60;

export const ITEMS = {
  screwdriver: { name: 'Screwdriver', blurb: 'A brass screwdriver, still warm from the plant pot.' },
  fuse: { name: 'Glass fuse', blurb: 'A fat glass fuse. The fuse box by the door wants exactly this.' },
  crank: { name: 'Clock crank', blurb: 'A winding crank. Something in this room has stopped ticking.' },
  journal: { name: 'Tide journal', blurb: '"Moon, shell, bell — the shelf remembers the order." — M.' },
  brasskey: { name: 'Brass key', blurb: 'Heavy, salt-crusted, and cut for the door\u2019s lowest lock.' },
};

// Clickable regions in the 1280x720 logical room. Order is tab order.
export const HOTSPOTS = [
  { id: 'plant', label: 'Potted palm', x: 262, y: 420, w: 104, h: 180 },
  { id: 'vent', label: 'Wall vent', x: 66, y: 74, w: 150, h: 34 },
  { id: 'fusebox', label: 'Fuse box', x: 884, y: 292, w: 62, h: 96 },
  { id: 'painting', label: 'Lighthouse painting', x: 648, y: 112, w: 234, h: 176 },
  { id: 'books', label: 'Bookshelf', x: 36, y: 118, w: 214, h: 372 },
  { id: 'clock', label: 'Grandfather clock', x: 374, y: 118, w: 92, h: 330 },
  { id: 'desk', label: 'Archivist\u2019s desk', x: 500, y: 448, w: 330, h: 152 },
  { id: 'window', label: 'Arched window', x: 500, y: 96, w: 132, h: 300 },
  { id: 'rug', label: 'Woven rug', x: 430, y: 596, w: 330, h: 30 },
  { id: 'keypadlock', label: 'Lock 1 · Keypad', x: 978, y: 238, w: 234, h: 104 },
  { id: 'diallock', label: 'Lock 2 · Symbol dials', x: 978, y: 356, w: 234, h: 104 },
  { id: 'keylock', label: 'Lock 3 · Brass key', x: 978, y: 474, w: 234, h: 104 },
];

export function createState() {
  return {
    screen: 'title', // title | play | keypad | dial | win | lose
    paused: false,
    timeLeft: TIDE_SECONDS,
    elapsed: 0,
    hintsUsed: 0,
    clicks: 0,
    inventory: [],
    selected: null,
    flags: {
      screwdriver: false, ventOpen: false, fuse: false, power: false,
      drawerOpen: false, crank: false, journal: false,
      clockWound: false, brasskey: false,
    },
    locks: { keypad: false, dial: false, key: false },
    keypadEntry: '',
    dials: ['wave', 'star', 'key'],
    message: 'The tide is coming in. Three locks hold the archive door.',
    messageAt: 0,
    shake: 0,
    flash: 0,
    particles: [],
    hover: null,
    focusIndex: -1,
  };
}

export function say(state, text) {
  state.message = text;
  state.messageAt = state.elapsed;
}

function give(state, item, events) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  events.push('pickup');
}

function burst(state, x, y, color, n = 16) {
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const sp = 40 + Math.random() * 120;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: 0.7 + Math.random() * 0.5, age: 0, color, r: 2 + Math.random() * 3,
    });
  }
}

export function locksOpen(state) {
  return [state.locks.keypad, state.locks.dial, state.locks.key].filter(Boolean).length;
}

function maybeWin(state, events) {
  if (locksOpen(state) === 3 && state.screen !== 'win') {
    state.screen = 'win';
    events.push('win');
    say(state, 'The last bolt slides home. Dawn, salt air — you are out.');
  }
}

// One room interaction. Returns sound-event names for the caller to play.
export function interact(state, id) {
  const events = [];
  const f = state.flags;
  state.clicks += 1;
  switch (id) {
    case 'plant':
      if (!f.screwdriver) {
        f.screwdriver = true;
        give(state, 'screwdriver', events);
        burst(state, 314, 470, '#ffd166');
        say(state, 'Buried in the palm pot: a brass screwdriver. Someone planned an exit.');
      } else say(state, 'The palm rustles. Nothing else is buried here.');
      break;
    case 'vent':
      if (f.ventOpen) say(state, 'The vent gapes open. The fuse is already yours.');
      else if (f.screwdriver) {
        f.ventOpen = true; f.fuse = true;
        give(state, 'fuse', events);
        burst(state, 141, 91, '#8be9fd');
        say(state, 'Four screws out. Behind the vent grille: a glass fuse, taped to a note — "for the dark".');
      } else { events.push('denied'); say(state, 'The vent grille is screwed shut. You need a screwdriver.'); }
      break;
    case 'fusebox':
      if (f.power) say(state, 'The fuse hums. The keypad and the painting\u2019s UV lamp are alive.');
      else if (f.fuse) {
        f.power = true;
        events.push('unlock');
        burst(state, 915, 340, '#ffe08a', 22);
        say(state, 'The fuse seats with a clunk. Lights wake — and violet light spills over the painting.');
      } else { events.push('denied'); say(state, 'An empty fuse socket. No power, no keypad, no UV lamp.'); }
      break;
    case 'painting':
      if (f.power) say(state, 'Under UV light the lighthouse beams spell it out: 7 · 4 · 2. Hidden in plain sight all along.');
      else say(state, 'A lighthouse at dusk. The paint looks oddly layered, as if something hides under it.');
      break;
    case 'books':
      say(state, 'Three spines are gilded, top to bottom: a MOON, a SHELL, a BELL. The shelf remembers an order.');
      break;
    case 'clock':
      if (f.clockWound) say(state, 'The clock ticks again, smug. Its secret compartment stands empty.');
      else if (f.crank) {
        f.clockWound = true; f.brasskey = true;
        give(state, 'brasskey', events);
        events.push('bell');
        burst(state, 420, 250, '#ffd166', 24);
        say(state, 'The crank turns, the bell tolls twice — and a compartment clicks open: the brass key.');
      } else say(state, 'A grandfather clock, stopped at 7:42. Its winding square is empty. It wants a crank.');
      break;
    case 'desk':
      if (f.drawerOpen && !f.journal) {
        f.journal = true;
        give(state, 'journal', events);
        say(state, 'Inside the drawer, under the crank: M.\u2019s tide journal. "Moon, shell, bell."');
      } else if (f.drawerOpen) say(state, 'The sprung drawer holds only tide tables and a cold mug.');
      else { events.push('denied'); say(state, 'The desk drawer is locked — wired, oddly, to the door\u2019s keypad lock.'); }
      break;
    case 'window':
      say(state, 'Moonlight on black water. The tide is already licking the archive steps.');
      break;
    case 'rug':
      say(state, 'Under the rug: wet boards and a chalk arrow pointing at the painting. Helpful, M.');
      break;
    case 'keypadlock':
      if (state.locks.keypad) say(state, 'Lock 1 stands open, its bolt withdrawn.');
      else if (!f.power) { events.push('denied'); say(state, 'The keypad is dark. It needs power before it needs a code.'); }
      else { state.screen = 'keypad'; state.keypadEntry = ''; events.push('click'); }
      break;
    case 'diallock':
      if (state.locks.dial) say(state, 'Lock 2 stands open: moon, shell, bell.');
      else { state.screen = 'dial'; events.push('click'); }
      break;
    case 'keylock':
      if (state.locks.key) say(state, 'Lock 3 stands open.');
      else if (f.brasskey) {
        state.locks.key = true;
        events.push('unlock');
        burst(state, 1095, 526, '#ffd166', 26);
        say(state, 'The brass key turns like it was oiled yesterday. Lock 3 opens.');
        maybeWin(state, events);
      } else { events.push('denied'); say(state, 'A heavy brass keyhole. The key is somewhere in this room.'); }
      break;
    default:
      break;
  }
  return events;
}

export function pressKeypad(state, digit) {
  const events = [];
  if (digit === 'C') { state.keypadEntry = ''; events.push('click'); return events; }
  if (digit === 'E') {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.locks.keypad = true;
      state.screen = 'play';
      if (!state.flags.drawerOpen) {
        state.flags.drawerOpen = true;
        state.flags.crank = true;
        give(state, 'crank', events);
        say(state, 'Lock 1 opens — and across the room the desk drawer springs open. A clock crank lies inside.');
      } else say(state, 'Lock 1 opens.');
      events.push('unlock');
      burst(state, 1095, 290, '#7bf1a8', 26);
      maybeWin(state, events);
    } else {
      events.push('denied');
      state.shake = 0.35;
      state.keypadEntry = '';
      say(state, 'The keypad buzzes red. Wrong code. The painting knows.');
    }
    return events;
  }
  if (state.keypadEntry.length < 3) {
    state.keypadEntry += digit;
    events.push('beep');
  }
  return events;
}

export function turnDial(state, index) {
  const events = ['dialTurn'];
  const cur = SYMBOLS.indexOf(state.dials[index]);
  state.dials[index] = SYMBOLS[(cur + 1) % SYMBOLS.length];
  if (state.dials.every((d, i) => d === DIAL_ANSWER[i])) {
    state.locks.dial = true;
    state.screen = 'play';
    events.push('unlock');
    burst(state, 1095, 408, '#7bf1a8', 26);
    say(state, 'Moon, shell, bell. The dials align and Lock 2 rolls open.');
    maybeWin(state, events);
  }
  return events;
}

export function hintFor(state) {
  const f = state.flags;
  if (!f.screwdriver) return 'Search the room by hand first. The potted palm looks recently disturbed.';
  if (!f.ventOpen) return 'A screwdriver opens screwed things. Check the vent above the bookshelf.';
  if (!f.power) return 'The fuse belongs in the fuse box beside the door.';
  if (!state.locks.keypad) return 'Power woke the UV lamp. Look at the painting, then feed the keypad its three digits.';
  if (!f.journal) return 'The keypad sprang the desk drawer. Take everything in it — read the journal.';
  if (!f.clockWound) return 'The crank fits the stopped clock. Wind it and listen.';
  if (!state.locks.dial) return 'Moon, shell, bell — set the three dials on Lock 2 in the bookshelf\u2019s order.';
  if (!state.locks.key) return 'The brass key from the clock opens Lock 3, the lowest lock.';
  return 'You are already out. Breathe.';
}

export function scoreFor(state) {
  const timeBonus = Math.max(0, Math.floor(state.timeLeft)) * 2;
  return Math.max(100, 1000 + timeBonus - state.hintsUsed * 75 - state.clicks * 2);
}
