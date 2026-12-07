// The Last Lighthouse Mail — input: mouse hover and click, the cursor, the
// label bar that says what you are pointing at, and the few keys we use.
window.LLM = window.LLM || {};

LLM.input = (function () {
  const NAMES = {
    post: 'Post', boat: 'the Boat', crate: 'the Crate', tidepool: 'the Tide Pool',
    bell: 'the Fog Bell', door: 'Lamp Room Door', lampwindow: 'the Lamp Window', oilcan: 'the Oil Can',
    lamp: 'the Great Lamp', cabinet: 'the Cabinet', window: 'the Window', doorback: 'the Door'
  };

  function labelEl() { return document.getElementById('labelbar'); }
  function setLabel(t) { labelEl().textContent = t; }

  function refreshLabel() {
    const G = LLM.G;
    const sel = LLM.inv.selected();
    const hs = G.hover ? LLM.hotspotById(G.hover) : null;
    if (sel && hs) { setLabel('Use ' + LLM.inv.ITEMS[sel].name + ' with ' + NAMES[hs.id]); return; }
    if (hs) { setLabel(hs.label()); return; }
    if (sel) { setLabel(LLM.inv.ITEMS[sel].name + ' in hand \u2014 click where to use it'); return; }
    if (LLM.G.scene === 'lamp') { setLabel('The Lamp Room'); return; }
    setLabel('The Last Lighthouse Mail');
  }

  function canvasPos(ev, canvas) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - r.left) * (canvas.width / r.width),
      y: (ev.clientY - r.top) * (canvas.height / r.height)
    };
  }

  function bind(canvas) {
    canvas.addEventListener('mousemove', function (ev) {
      if (LLM.dlg.isOpen() || LLM.G.ended && LLM.G.boatDocked) { canvas.style.cursor = 'default'; return; }
      const p = canvasPos(ev, canvas);
      const hs = LLM.hotspotAt(p.x, p.y);
      LLM.G.hover = hs ? hs.id : null;
      canvas.style.cursor = hs ? 'pointer' : 'default';
      refreshLabel();
    });

    canvas.addEventListener('click', function (ev) {
      LLM.audio.unlock();
      if (LLM.dlg.isOpen()) { LLM.dlg.advance(); return; }
      if (LLM.G.ended) return;
      const p = canvasPos(ev, canvas);
      const G = LLM.G;
      const hs = LLM.hotspotAt(p.x, p.y);
      if (hs) {
        G.wren.tx = hs.walk[0]; G.wren.ty = hs.walk[1];
        G.pending = { id: hs.id, useItem: !!LLM.inv.selected() };
        if (Math.hypot(G.wren.x - G.wren.tx, G.wren.y - G.wren.ty) < 6) arrive();
      } else {
        const band = LLM.scenes[G.scene].walkBand;
        G.wren.tx = Math.max(30, Math.min(1250, p.x));
        G.wren.ty = Math.max(band[0], Math.min(band[1], p.y));
        G.pending = null;
      }
    });

    document.getElementById('dialogue').addEventListener('click', function () {
      LLM.dlg.advance();
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { LLM.dlg.close(); }
      else if (ev.key === 'i' || ev.key === 'I') {
        const bar = document.getElementById('invbar');
        bar.classList.add('flash');
        setTimeout(function () { bar.classList.remove('flash'); }, 450);
      } else if (ev.key === 'm' || ev.key === 'M') {
        const muted = LLM.audio.toggleMute();
        setLabel(muted ? 'Sound off' : 'Sound on');
        setTimeout(refreshLabel, 900);
      }
    });
  }

  // Wren has arrived at a hotspot: use the item in hand, or just use it.
  function arrive() {
    const G = LLM.G;
    if (!G.pending) return;
    const hs = LLM.hotspotById(G.pending.id);
    const useItem = G.pending.useItem;
    G.pending = null;
    if (!hs) return;
    if (useItem && LLM.inv.selected()) LLM.inv.useSelectedOn(hs);
    else LLM.interact(hs);
  }

  return { bind: bind, refreshLabel: refreshLabel, setLabel: setLabel, arrive: arrive, NAMES: NAMES };
})();
