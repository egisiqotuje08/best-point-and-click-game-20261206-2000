// puzzles.js — hotspots and the story puzzle chain: every solution follows from the story, never from combining everything.
import { bramGreeting, endingRecap } from './npc-memory.js';

// hotspotsFor returns the usable hotspots of a scene with their verbs and actions.
export function hotspotsFor(scene) {
  if (scene === 'lamp') return lampHotspots;
  if (scene === 'end') return endHotspots;
  return harborHotspots;
}

const harborHotspots = [
  {
    id: 'bram', x: 606, y: 364, w: 110, h: 176, walkX: 600,
    label: () => 'Talk to Bram',
    act: (s, item, api) => {
      if (item === 'fish') return api.say([['Bram', 'For me? No — that fish is for the gull, Nori. He holds my key.']]);
      if (item) return api.say([['Bram', 'Keep that, cat. You will need it more than I will.']]);
      api.sound.purr(); return api.say(bramGreeting(s.memory));
    },
  },
  {
    id: 'gull', x: 430, y: 356, w: 96, h: 60, walkX: 430,
    label: (s, item) => (item === 'fish' ? 'Give Fish to Gull' : 'Look at Gull'),
    act: (s, item, api) => {
      const m = s.memory;
      if (item === 'fish') {
        m.fedGull = true; api.inv.remove('fish'); api.sound.gull();
        return api.say([
          ['Nori', 'One silver fish. No chasing, no claws. Just supper.'],
          ['Gull', 'Kree! …Kree.'],
          ['Nori', 'He dropped something brass by the post. A key, traded fair.'],
        ]);
      }
      if (m.fedGull) return api.say([['Nori', 'He preens like he invented kindness. We are friends now.']]);
      return api.say([
        ['Nori', 'The gull sits on Bram’s key like it is an egg. He is not evil. He is hungry.'],
        ['Nori', 'Bram said he loves fish. There is a bucket on the dock.'],
      ]);
    },
  },
  {
    id: 'key', x: 492, y: 478, w: 44, h: 30, walkX: 500,
    visible: s => s.memory.fedGull && !s.memory.gotKey,
    label: () => 'Take Brass Key',
    act: (s, item, api) => {
      s.memory.gotKey = true; api.inv.add('key'); api.sound.pickup();
      return api.say([['Nori', 'The brass key, still warm from the gull. The lamp room door will open now.']]);
    },
  },
  {
    id: 'bucket', x: 146, y: 444, w: 64, h: 46, walkX: 220,
    label: s => (s.memory.fedGull || api_hasFish(s) ? 'Look in Bucket' : 'Take Fish'),
    act: (s, item, api) => {
      if (s.memory.fedGull) return api.say([['Nori', 'Empty. One fish was the whole treaty, and it worked.']]);
      if (api.inv.has('fish')) return api.say([['Nori', 'One fish is enough for one gull. Probably.']]);
      api.inv.add('fish'); api.sound.pickup();
      return api.say([['Nori', 'A silver fish, fresh from the bucket. Gull diplomacy, ready.']]);
    },
  },
  {
    id: 'oil', x: 886, y: 432, w: 42, h: 50, walkX: 860,
    visible: s => !s.memory.tookOil,
    label: () => 'Take Oil Can',
    act: (s, item, api) => {
      s.memory.tookOil = true; api.inv.add('oil'); api.sound.pickup();
      return api.say([['Nori', 'The oil can. Heavy, sloshing, exactly what a dead lamp wants.']]);
    },
  },
  {
    id: 'door', x: 1012, y: 394, w: 58, h: 80, walkX: 980,
    label: (s, item) => (item === 'key' ? 'Unlock Lamp Room Door' : s.memory.unlocked ? 'Climb to Lamp Room' : 'Open Lamp Room Door'),
    act: (s, item, api) => {
      const m = s.memory;
      if (m.unlocked) { api.goScene('lamp', 200); return api.say([['Nori', 'Up the winding stairs, past forty years of Bram’s footprints.']]); }
      if (item === 'key') {
        m.unlocked = true; api.sound.unlock();
        return api.say([['Nori', 'The key turns like it remembers the lock. Click. The lamp room is open.']]);
      }
      if (api.inv.has('key')) return api.say([['Nori', 'Locked. I have the brass key — I should use it on this door.']]);
      return api.say([['Nori', 'Locked fast. Bram’s gull has the key, and Bram says the gull loves fish.']]);
    },
  },
  {
    id: 'lighthouse', x: 985, y: 60, w: 100, h: 90, walkX: 900,
    label: () => 'Look at Lighthouse',
    act: (s, item, api) => api.say([
      ['Nori', 'The lamp glass is dark. Somewhere out there a ship is counting on it.'],
      ['Nori', 'Oil, a clean lens, and a match. In that order, like Bram always says.'],
    ]),
  },
];

function api_hasFish(s) { return s.invRef && s.invRef.has('fish'); }

const lampHotspots = [
  {
    id: 'lamp', x: 545, y: 120, w: 230, h: 310, walkX: 520,
    label: (s, item) => item === 'oil' ? 'Fill Lamp with Oil' : item === 'rag' ? 'Clean Lens with Rag' : item === 'matches' ? 'Light the Lamp' : 'Examine Lamp',
    act: (s, item, api) => {
      const m = s.memory;
      if (item === 'oil') {
        if (m.filledLamp) return api.say([['Nori', 'Already full. One more drop and it would spill.']]);
        m.filledLamp = true; api.inv.remove('oil'); api.sound.pickup();
        return api.say([['Nori', 'Oil in, slow and steady. Now the lens — salt fog would scatter the light.']]);
      }
      if (item === 'rag') {
        if (m.cleanedLens) return api.say([['Nori', 'It shines already. I can see my own whiskers in it.']]);
        m.cleanedLens = true; api.sound.click();
        return api.say([['Nori', 'Round and round with the rag. The salt fog lifts — the lens is clear as spring water.']]);
      }
      if (item === 'matches') {
        if (!m.filledLamp) return api.say([['Nori', 'A match on a dry lamp? It would flare and die. Oil first — Bram’s order.']]);
        if (!m.cleanedLens) return api.say([['Nori', 'Not yet. Light through a fogged lens scatters into nothing. The rag first.']]);
        m.litLamp = true; api.sound.ignite(); api.goScene('end', 520);
        return api.say(endingRecap(m));
      }
      if (!m.filledLamp) return api.say([['Nori', 'Dry as a bone. The oil can first, then the rag, then a match.']]);
      if (!m.cleanedLens) return api.say([['Nori', 'Oil in. Now polish the lens — my rag was made for this.']]);
      return api.say([['Nori', 'Oil in, lens clear. All it wants now is a match. Bram keeps them in the drawer.']]);
    },
  },
  {
    id: 'telescope', x: 930, y: 240, w: 140, h: 190, walkX: 900,
    label: () => 'Look through Telescope',
    act: (s, item, api) => {
      s.memory.sawShip = true; api.sound.click();
      return api.say([
        ['Nori', 'Through the brass tube: a ship, riding low, turning toward the rocks.'],
        ['Nori', 'Her bell rings twice. She is counting on this light. Hurry, paws.'],
      ]);
    },
  },
  {
    id: 'drawer', x: 1074, y: 374, w: 152, h: 100, walkX: 1030,
    label: s => (s.memory.tookMatches ? 'Look in Drawer' : 'Open Drawer'),
    act: (s, item, api) => {
      if (s.memory.tookMatches) return api.say([['Nori', 'Charts, twine, and a button Bram swears is lucky. No more matches.']]);
      s.memory.tookMatches = true; api.inv.add('matches'); api.sound.pickup();
      return api.say([['Nori', 'Matches, dry and ready. Bram keeps them where the lamp can find them.']]);
    },
  },
  {
    id: 'window', x: 86, y: 66, w: 308, h: 228, walkX: 300,
    label: () => 'Look out Window',
    act: (s, item, api) => api.say([
      ['Nori', 'Dusk is draining out of the sky. The sea is turning the colour of slate.'],
      ['Nori', 'Somewhere below, Bram is watching the dark come in. He trusts me. Odd, and warm.'],
    ]),
  },
  {
    id: 'stairs', x: 26, y: 374, w: 98, h: 100, walkX: 150,
    label: () => 'Go Downstairs',
    act: (s, item, api) => { api.goScene('harbor', 960); return api.say([['Nori', 'Down again. The harbor smells of salt and fish and second chances.']]); },
  },
];

const endHotspots = [
  {
    id: 'bram', x: 606, y: 364, w: 110, h: 176, walkX: 600,
    label: () => 'Talk to Bram',
    act: (s, item, api) => api.say(bramGreeting(s.memory)),
  },
  {
    id: 'ship', x: 272, y: 340, w: 244, h: 122, walkX: 430,
    label: () => 'Watch the Ship',
    act: (s, item, api) => api.say([['Nori', 'She slides past the rocks, bell ringing thanks into the dark. We did that.']]),
  },
];
