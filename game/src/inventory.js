// The Last Lighthouse Mail — inventory: the satchel strip under the scene,
// painted item icons, selection, and the use-item-with-hotspot rules.
window.LLM = window.LLM || {};

LLM.inv = (function () {
  const ITEMS = {
    hook: { name: 'Boat Hook' },
    cracker: { name: 'Fish Cracker' },
    key: { name: 'Brass Key' },
    oilcan: { name: 'Oil Can' }
  };
  let items = [];
  let selected = null;

  function drawIcon(ctx, id) {
    ctx.clearRect(0, 0, 48, 48);
    ctx.save(); ctx.translate(24, 24);
    if (id === 'hook') {
      ctx.strokeStyle = '#8a5f2e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-10, 16); ctx.lineTo(8, -12); ctx.stroke();
      ctx.strokeStyle = '#c7d0d8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(8, -12); ctx.quadraticCurveTo(20, -16, 16, -4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -12); ctx.lineTo(2, -4); ctx.stroke();
    } else if (id === 'cracker') {
      ctx.rotate(0.15);
      ctx.fillStyle = '#d8542e';
      ctx.beginPath(); ctx.roundRect(-16, -11, 32, 22, 4); ctx.fill();
      ctx.strokeStyle = '#8f2f16'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#ffe9b0';
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(2, -5); ctx.lineTo(2, 5); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(7, 0, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,200,0.8)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-16, -5); ctx.lineTo(16, -5); ctx.moveTo(-16, 5); ctx.lineTo(16, 5); ctx.stroke();
    } else if (id === 'key') {
      ctx.rotate(0.5);
      ctx.strokeStyle = '#e8c268'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(-8, -6, 8, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(14, 14); ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(14, 3); ctx.moveTo(12, 12); ctx.lineTo(18, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(120,84,20,0.6)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(-8, -6, 8, 0, Math.PI * 2); ctx.stroke();
    } else if (id === 'oilcan') {
      ctx.fillStyle = '#7a4a3a';
      ctx.beginPath(); ctx.roundRect(-14, -8, 28, 22, 4); ctx.fill();
      const g = ctx.createLinearGradient(-14, 0, 14, 0);
      g.addColorStop(0, 'rgba(255,220,180,0.28)'); g.addColorStop(1, 'rgba(0,0,0,0.3)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-14, -8, 28, 22, 4); ctx.fill();
      ctx.strokeStyle = '#3c2318'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#8a5a44';
      ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(22, -18); ctx.lineTo(25, -13); ctx.lineTo(13, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#3c2318'; ctx.stroke();
      ctx.strokeStyle = '#54382a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-2, -10, 8, Math.PI, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function render() {
    const bar = document.getElementById('inv');
    bar.innerHTML = '';
    for (const id of items) {
      const slot = document.createElement('div');
      slot.className = 'slot' + (selected === id ? ' selected' : '');
      slot.title = ITEMS[id].name;
      const c = document.createElement('canvas');
      c.width = 48; c.height = 48;
      drawIcon(c.getContext('2d'), id);
      slot.appendChild(c);
      slot.addEventListener('click', function () {
        LLM.audio.unlock(); LLM.audio.click();
        selected = (selected === id) ? null : id;
        render();
        LLM.input.refreshLabel();
      });
      slot.addEventListener('mouseenter', function () { LLM.input.setLabel(ITEMS[id].name); });
      slot.addEventListener('mouseleave', function () { LLM.input.refreshLabel(); });
      bar.appendChild(slot);
    }
  }

  // Using the selected item on a hotspot: every pairing gets its own answer.
  function useSelectedOn(hs) {
    const id = selected;
    const F = LLM.G.flags, A = LLM.audio;
    if (!id) return false;
    const say = function (t) { LLM.dlg.say('Wren', t); };

    if (id === 'cracker' && hs.id === 'post') { LLM.dlg.giveCracker(); return true; }
    if (id === 'key' && hs.id === 'door') {
      F.doorUnlocked = true;
      A.chime();
      LLM.deselect();
      LLM.dlg.say('Wren', 'It turns! Stiff as a winter hinge, but it turns. Up we go.', function () { LLM.goScene('lamp'); });
      return true;
    }
    if (id === 'oilcan' && hs.id === 'lamp') {
      F.oilUsed = true;
      LLM.G.pourAnim = 1.1;
      A.pour();
      LLM.inv.remove('oilcan');
      LLM.dlg.say('Wren', 'Filled to the brim, not a drop wasted. Now \u2014 one match, struck true.');
      return true;
    }
    if (id === 'hook' && hs.id === 'tidepool') { useHookOnPool(); return true; }

    // specific wrong pairings
    const wrong = {
      'hook:post': 'Post eyes the hook the way sailors eye weather. \u201cDon\u2019t even think about it, keeper.\u201d',
      'hook:door': 'I could hook the door all day. It would still be locked, and I\u2019d still be out here.',
      'hook:lamp': 'The lamp is indoors and enormous. The hook is neither.',
      'hook:bell': 'Ringing the bell with a boat hook. Post would never let me forget it. Neither would my ears.',
      'cracker:door': 'Feeding the door won\u2019t open it. Feeding the gull might open everything else.',
      'cracker:tidepool': 'The crab would love that. The crab is not who I\u2019m negotiating with.',
      'cracker:lamp': 'Cracker crumbs in the great lamp. The logbook would hear about this.',
      'cracker:bell': 'A cracker makes a poor clapper. Post agrees, loudly, from wherever he is.',
      'key:lamp': 'The key fits doors, not lamps. Lamps take oil and matches.',
      'key:tidepool': 'The key is already brass and already found \u2014 wait, no. Wrong pool, wrong key. Focus, Wren.',
      'key:post': 'Post is many things, but he is not a lock.',
      'key:bell': 'You can\u2019t unlock a bell. You can only apologise to it afterwards.',
      'oilcan:post': 'He\u2019d drink it, blame me, and glow slightly. No.',
      'oilcan:door': 'Oiling the hinges of a locked door just gives me a quiet locked door.',
      'oilcan:tidepool': 'The tide pool is full of water. The lamp is the one that\u2019s thirsty.',
      'oilcan:bell': 'The bell rings fine. It\u2019s the lamp that needs a drink.'
    };
    const line = wrong[id + ':' + hs.id];
    if (line) { say(line); return true; }
    say('No. Those two don\u2019t belong together.');
    return true;
  }

  function useHookOnPool() {
    const F = LLM.G.flags;
    F.keyTaken = true;
    LLM.audio.splash();
    setTimeout(function () { LLM.audio.chime(); }, 250);
    LLM.inv.add('key');
    LLM.dlg.say('Wren', 'Easy does it\u2026 got it! The brass key, green with the sea and heavy as a promise. The crab keeps the puddle. Fair trade.');
  }

  return {
    ITEMS: ITEMS,
    render: render,
    add: function (id) { if (!items.includes(id)) { items.push(id); render(); } },
    remove: function (id) {
      items = items.filter(function (i) { return i !== id; });
      if (selected === id) selected = null;
      render(); LLM.input.refreshLabel();
    },
    has: function (id) { return items.includes(id); },
    list: function () { return items.slice(); },
    selected: function () { return selected; },
    select: function (id) { selected = id; render(); LLM.input.refreshLabel(); },
    clear: function () { items = []; selected = null; render(); },
    useSelectedOn: useSelectedOn,
    useHookOnPool: useHookOnPool
  };
})();

LLM.deselect = function () { LLM.inv.select(null); };
