// The Last Lighthouse Mail — world: game state, scenes, hotspots and the
// puzzle logic that fires when Wren reaches something and uses it.
window.LLM = window.LLM || {};

LLM.G = {
  scene: 'jetty',
  ended: false,
  flags: {
    metPost: false, crateOpened: false, crackerTaken: false, crackerGiven: false,
    hookTaken: false, keyTaken: false, poolTried: false,
    oilDropped: false, oilTaken: false, bellRung: 0,
    doorUnlocked: false, matchesSeen: false, oilUsed: false, lampLit: false
  },
  wren: { x: 330, y: 585, tx: 330, ty: 585, moving: false, face: 1, walkPhase: 0 },
  hover: null,          // hotspot id under the mouse
  pending: null,        // hotspot id to use when Wren arrives
  postFly: -1,          // -1 idle; 0..1 Post's cracker flight
  pourAnim: 0,          // seconds left of the oil-pouring animation
  boatX: -340,          // the mail boat, sails in during the ending
  boatDocked: false,
  beam: 0,              // lighthouse beam angle once lit
  time: 0
};

LLM.resetGame = function () {
  const G = LLM.G;
  G.scene = 'jetty';
  G.ended = false;
  for (const k in G.flags) G.flags[k] = (k === 'bellRung') ? 0 : false;
  G.wren.x = 330; G.wren.y = 585; G.wren.tx = 330; G.wren.ty = 585;
  G.wren.moving = false; G.wren.face = 1;
  G.hover = null; G.pending = null;
  G.postFly = -1; G.pourAnim = 0; G.boatX = -340; G.boatDocked = false;
  LLM.inv.clear();
  LLM.dlg.close();
  document.getElementById('ending').classList.add('hidden');
  LLM.input.refreshLabel();
};

LLM.scenes = {
  jetty: {
    walkBand: [540, 655],
    hotspots: [
      { id: 'post', x: 168, y: 300, w: 110, h: 130, walk: [300, 575], glint: [222, 330],
        label: function () { return 'Talk to Post'; } },
      { id: 'boat', x: 40, y: 455, w: 240, h: 105, walk: [285, 580], glint: [150, 490],
        label: function () { return LLM.G.flags.hookTaken ? 'Look at the Boat' : 'Take Boat Hook'; } },
      { id: 'crate', x: 330, y: 460, w: 120, h: 95, walk: [392, 592], glint: [390, 490],
        label: function () { return LLM.G.flags.crackerTaken ? 'Look at the Crate' : 'Open the Crate'; } },
      { id: 'oilcan', x: 594, y: 544, w: 58, h: 54, walk: [622, 602], glint: [622, 564],
        label: function () { return 'Take the Oil Can'; } },
      { id: 'tidepool', x: 25, y: 585, w: 200, h: 105, walk: [225, 628], glint: [120, 640],
        label: function () { return 'Look in the Tide Pool'; } },
      { id: 'bell', x: 862, y: 375, w: 105, h: 115, walk: [905, 590], glint: [914, 425],
        label: function () { return 'Ring the Fog Bell'; } },
      { id: 'door', x: 1046, y: 420, w: 84, h: 135, walk: [1078, 605], glint: [1088, 480],
        label: function () { return LLM.G.flags.doorUnlocked ? 'Enter the Lamp Room' : 'Open the Lamp Room Door'; } },
      { id: 'lampwindow', x: 1032, y: 118, w: 112, h: 100, walk: [985, 605], glint: [1088, 165],
        label: function () { return 'Look at the Lamp Window'; } }
    ]
  },
  lamp: {
    walkBand: [495, 610],
    hotspots: [
      { id: 'lamp', x: 520, y: 165, w: 240, h: 320, walk: [640, 565], glint: [640, 300],
        label: function () { return LLM.G.flags.oilUsed ? 'Light the Lamp' : 'Look at the Great Lamp'; } },
      { id: 'cabinet', x: 118, y: 315, w: 195, h: 250, walk: [215, 565], glint: [215, 420],
        label: function () { return 'Open the Cabinet'; } },
      { id: 'window', x: 838, y: 105, w: 215, h: 200, walk: [945, 560], glint: [945, 200],
        label: function () { return 'Look out the Window'; } },
      { id: 'doorback', x: 1052, y: 290, w: 130, h: 285, walk: [1105, 580], glint: [1117, 430],
        label: function () { return 'Go Back Down'; } }
    ]
  }
};

LLM.hotspotById = function (id) {
  const all = LLM.scenes.jetty.hotspots.concat(LLM.scenes.lamp.hotspots);
  for (const h of all) if (h.id === id) return h;
  return null;
};

LLM.hotspotAt = function (x, y) {
  const list = LLM.scenes[LLM.G.scene].hotspots;
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    // the oil can is only there to click once Post has dropped it
    if (h.id === 'oilcan' && !(LLM.G.flags.oilDropped && !LLM.G.flags.oilTaken)) continue;
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
};

LLM.goScene = function (name) {
  const G = LLM.G;
  G.scene = name;
  G.hover = null;
  if (name === 'lamp') { G.wren.x = 1080; G.wren.y = 580; G.wren.tx = 1080; G.wren.ty = 580; G.wren.face = -1; }
  if (name === 'jetty') { G.wren.x = 1050; G.wren.y = 600; G.wren.tx = 1050; G.wren.ty = 600; G.wren.face = -1; }
  LLM.input.refreshLabel();
};

// Plain click on a hotspot, no inventory item in hand.
LLM.interact = function (hs) {
  const G = LLM.G, F = G.flags, A = LLM.audio;
  switch (hs.id) {
    case 'post':
      LLM.dlg.talkToPost();
      break;
    case 'boat':
      if (!F.hookTaken) {
        F.hookTaken = true;
        A.splash();
        LLM.inv.add('hook');
        LLM.dlg.say('Wren', 'The boat hook, out of the bilge. Every keeper\u2019s third hand \u2014 for reaching things that don\u2019t want to be reached.');
      } else {
        LLM.dlg.say('Wren', 'My little boat. She leaks a bit and complains a lot, rather like Post.');
      }
      break;
    case 'crate':
      if (!F.crackerTaken) {
        F.crateOpened = true; F.crackerTaken = true;
        A.thunk();
        LLM.inv.add('cracker');
        LLM.dlg.say('Wren', 'Ships\u2019 stores. Rope, tar, lamp wicks\u2026 and one fish cracker, still in its wrapper. Post\u2019s favourite currency.');
      } else {
        LLM.dlg.say('Wren', 'Just rope and tar left. The cracker is spoken for.');
      }
      break;
    case 'oilcan':
      if (F.oilDropped && !F.oilTaken) {
        F.oilTaken = true;
        A.thunk();
        LLM.inv.add('oilcan');
        LLM.dlg.say('Wren', 'The oil can, a little dented from its travels. Post\u2019s aim is better than his manners.');
      }
      break;
    case 'tidepool':
      if (F.keyTaken) {
        LLM.dlg.say('Wren', 'The crab is back on his rock, king of all he surveys. Which is a puddle.');
      } else if (LLM.inv.has('hook')) {
        LLM.inv.useHookOnPool();
      } else {
        F.poolTried = true;
        A.splash();
        LLM.dlg.say('Wren', 'Something brass is glinting down there \u2014 ow! The crab has opinions about whose it is. I need something long, with a hook on the end.');
      }
      break;
    case 'bell':
      F.bellRung++;
      A.bell();
      if (!F.crackerGiven) {
        LLM.dlg.say('Post', 'Oi! Some of us are trying to be hungry in peace. Ring that again and I\u2019ll eat the rope it hangs from.');
      } else if (F.lampLit) {
        LLM.dlg.say('Post', 'Yes, yes, the lamp\u2019s lit, we can all hear you celebrating.');
      } else {
        LLM.dlg.say('Post', 'My ears! I am a navigation aid, keeper, not a percussion section.');
      }
      break;
    case 'door':
      if (F.doorUnlocked) { LLM.goScene('lamp'); }
      else if (LLM.inv.has('key')) {
        LLM.dlg.say('Wren', 'Locked tight. I have the brass key \u2014 I should use it on the door.');
      } else {
        A.thunk();
        LLM.dlg.say('Wren', 'Locked tight, and the key\u2019s not on its hook. Somebody around here has been tidying. Somebody with feathers.');
      }
      break;
    case 'lampwindow':
      if (F.lampLit) LLM.dlg.say('Wren', 'There she burns. Steady as a star that clocked in for work.');
      else LLM.dlg.say('Wren', 'Dark as a pocket up there. The lamp\u2019s been out since the afternoon watch \u2014 and the mail boat is steering straight for our rocks.');
      break;
    case 'lamp':
      if (F.oilUsed) { LLM.lightTheLamp(); }
      else if (LLM.inv.has('oilcan')) {
        LLM.dlg.say('Wren', 'She\u2019s dry. I have the oil \u2014 I should use the oil can on the lamp first.');
      } else {
        LLM.dlg.say('Wren', 'The great lamp, cold and dry as a bone. She drinks oil before she gives light \u2014 and there\u2019s a can of it somewhere with my name on it.');
      }
      break;
    case 'cabinet':
      if (!F.matchesSeen) {
        F.matchesSeen = true;
        LLM.dlg.say('Wren', 'Matches, spare wicks, a polished mantle, the logbook. Everything a lamp could want \u2014 except oil.');
      } else {
        LLM.dlg.say('Wren', 'Still no oil in here. Post swears he saw the can up on the balcony ledge, in another life, before crackers.');
      }
      break;
    case 'window':
      LLM.dlg.say('Wren', 'Fog like wet wool, all the way down. The mail boat is out there somewhere, steering by our light. Or she would be, if we had one.');
      break;
    case 'doorback':
      LLM.goScene('jetty');
      break;
  }
};

LLM.lightTheLamp = function () {
  const G = LLM.G, F = G.flags;
  F.lampLit = true;
  LLM.audio.matchStrike();
  LLM.dlg.say('Wren', 'One match\u2026 there. There she goes. Burn steady, old girl \u2014 bring them home.', function () {
    LLM.startEnding();
  });
};

LLM.startEnding = function () {
  const G = LLM.G;
  G.ended = true;
  LLM.goScene('jetty');
  G.wren.x = 700; G.wren.y = 590; G.wren.tx = 700; G.wren.ty = 590; G.wren.face = -1;
  // the mail boat sails in during the main loop; when it docks the card shows
};
