// npc-memory.js — Keeper Bram remembers everything Nori the cat does; his lines change with each flag.
export function createMemory() {
  return {
    metBram: false, fedGull: false, tookOil: false, gotKey: false,
    unlocked: false, filledLamp: false, cleanedLens: false, tookMatches: false,
    sawShip: false, litLamp: false, talks: 0,
  };
}

// bramGreeting returns Bram's dialogue for the current memory state.
export function bramGreeting(m) {
  m.talks++;
  if (m.litLamp) return [
    ['Bram', 'Look at her sweep the water. Forty years I kept that light, Nori.'],
    ['Bram', 'Tonight the cat kept it. I will not forget that.'],
  ];
  if (m.fedGull && !m.gotKey) return [
    ['Bram', 'You fed that thief of a gull? Ha! He remembers kindness. So do I.'],
    ['Bram', 'He dropped my brass key by the post. Take it — the lamp room is yours.'],
  ];
  if (m.gotKey && !m.unlocked) return [
    ['Bram', 'That key opens the lamp room, top of the stairs. Mind the fogged lens.'],
  ];
  if (m.unlocked) return [
    ['Bram', 'Oil first, then a clean lens, then the match. In that order, like always.'],
    ['Bram', m.sawShip ? 'And hurry — you saw the ship yourself through my telescope.' : 'A ship is due past the rocks before full dark.'],
  ];
  if (!m.metBram) {
    m.metBram = true;
    return [
      ['Bram', 'Nori! The lamp died at dusk and my old knees will not climb tonight.'],
      ['Bram', 'A gull stole the brass key to the lamp room. He loves fish — there is a bucket by the dock.'],
      ['Bram', 'And the lens is fogged with salt. Oil can is by the steps. You know what to do, cat.'],
    ];
  }
  return [
    ['Bram', m.fedGull ? 'The gull still watches you. Friends now, eh?' : 'The gull, Nori. Fish first. He is not a villain, only hungry.'],
    ['Bram', 'Oil by the steps, rag in your paws, key from the gull. Then climb.'],
  ];
}

// endingRecap builds the final dialogue from every remembered deed.
export function endingRecap(m) {
  const lines = [['Nori', 'The lamp caught. The beam turned, slow and sure, across the black water.']];
  if (m.fedGull) lines.push(['Bram', 'You fed the thief instead of chasing him. That is why he gave the key back.']);
  if (m.sawShip) lines.push(['Bram', 'You spotted her through the telescope before I even heard her bell.']);
  if (m.cleanedLens) lines.push(['Bram', 'And you polished that lens till it shone like the day it was cast.']);
  lines.push(['Bram', 'The ship is past the rocks, safe. Forty years, and tonight the cat kept the light.']);
  lines.push(['Nori', 'Somebody had to. Now — about that fish you promised.']);
  return lines;
}
