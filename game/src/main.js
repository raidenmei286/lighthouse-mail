// The Last Lighthouse Mail — main: boot, the game loop, Wren's walking,
// Post's flight, the mail boat's arrival, and the ?shot= states the
// screenshots are taken from (real game states, set through the game's
// own state, dialogue and inventory functions).
window.LLM = window.LLM || {};
window.__LLM = LLM;

LLM.main = (function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  let last = 0;
  let endingCardShown = false;

  function update(dt) {
    const G = LLM.G, W = G.wren;
    G.time += dt;

    // walking
    const dx = W.tx - W.x, dy = W.ty - W.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      const speed = 300;
      const step = Math.min(dist, speed * dt);
      W.x += (dx / dist) * step;
      W.y += (dy / dist) * step;
      W.moving = true;
      W.walkPhase += dt * 11;
      if (dx > 2) W.face = 1; else if (dx < -2) W.face = -1;
    } else {
      if (W.moving && G.pending) LLM.input.arrive();
      W.moving = false;
    }

    // Post's cracker flight: perch -> balcony ledge -> perch; the oil can
    // drops to the jetty halfway home.
    if (G.postFly >= 0) {
      G.postFly += dt / 2.6;
      if (G.postFly >= 0.55 && !G.flags.oilDropped) {
        G.flags.oilDropped = true;
        LLM.audio.thunk();
      }
      if (G.postFly >= 1) G.postFly = -1;
    }

    if (G.pourAnim > 0) G.pourAnim -= dt;

    // the ending: the mail boat comes in and docks
    if (G.ended && !G.boatDocked) {
      G.boatX += 58 * dt;
      if (G.boatX >= 60) {
        G.boatX = 60;
        G.boatDocked = true;
        LLM.audio.chime();
        setTimeout(function () {
          if (LLM.G.ended) {
            document.getElementById('ending').classList.remove('hidden');
            endingCardShown = true;
          }
        }, 900);
      }
    }
  }

  function postPose() {
    const G = LLM.G;
    if (G.scene !== 'jetty') return null;
    if (G.ended && G.boatDocked) {
      return { x: G.boatX + 96, y: 492, flap: 0, letter: true };
    }
    if (G.postFly >= 0) {
      const p = G.postFly;
      const sx = 221, sy = 372, bx = 1018, by = 190;
      let x, y;
      if (p < 0.5) { const k = p * 2; x = sx + (bx - sx) * k; y = sy + (by - sy) * k - Math.sin(k * Math.PI) * 60; }
      else { const k = (p - 0.5) * 2; x = bx + (sx - bx) * k; y = by + (sy - by) * k - Math.sin(k * Math.PI) * 60; }
      return { x: x, y: y + 58, flap: Math.abs(Math.sin(G.time * 26)), letter: false };
    }
    return { x: 221, y: 372, flap: 0, letter: false };
  }

  function frame(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
    last = ts;
    update(dt);
    LLM.render.draw(ctx);
    const G = LLM.G;
    if (G.scene === 'jetty') {
      const pose = postPose();
      if (pose) LLM.chars.drawPost(ctx, pose.x, pose.y, pose);
    }
    LLM.chars.drawWren(ctx, G.wren.x, G.wren.y, G.wren.face, G.wren.walkPhase, G.wren.moving);
    requestAnimationFrame(frame);
  }

  // ---- screenshot states: real states, reached through the game's own API
  function applyShot(n) {
    const G = LLM.G, F = G.flags;
    LLM.dlg.setInstant(true);
    if (n === 1) {
      G.wren.x = 336; G.wren.y = 522; G.wren.tx = 336; G.wren.ty = 522; G.wren.face = -1;
      LLM.dlg.talkToPost();
    } else if (n === 2) {
      F.metPost = true; F.crateOpened = true; F.crackerTaken = true; F.crackerGiven = true;
      F.hookTaken = true; F.keyTaken = true; F.oilDropped = true; F.oilTaken = true;
      LLM.inv.add('key'); LLM.inv.add('oilcan'); LLM.inv.select('key');
      G.wren.x = 1006; G.wren.y = 602; G.wren.tx = 1006; G.wren.ty = 602; G.wren.face = 1;
      G.hover = 'door';
      LLM.input.refreshLabel();
    } else if (n === 3) {
      F.metPost = true; F.crackerGiven = true; F.keyTaken = true; F.doorUnlocked = true; F.oilTaken = true;
      LLM.inv.add('oilcan');
      LLM.goScene('lamp');
      G.wren.x = 512; G.wren.y = 566; G.wren.tx = 512; G.wren.ty = 566; G.wren.face = 1;
      LLM.dlg.say('Wren', 'The great lamp herself \u2014 cold, dry, and waiting. Oil first, then one match struck true, and the fog can mind its own business.');
    } else if (n === 4) {
      F.metPost = true; F.crackerGiven = true; F.keyTaken = true; F.doorUnlocked = true;
      F.oilUsed = true; F.lampLit = true;
      G.ended = true; G.boatX = 60; G.boatDocked = true;
      G.wren.x = 706; G.wren.y = 592; G.wren.tx = 706; G.wren.ty = 592; G.wren.face = -1;
      document.getElementById('ending').classList.remove('hidden');
      endingCardShown = true;
    }
  }

  function boot() {
    LLM.inv.render();
    LLM.input.bind(canvas);
    document.getElementById('again').addEventListener('click', function () {
      endingCardShown = false;
      LLM.resetGame();
    });
    const shot = new URLSearchParams(location.search).get('shot');
    if (shot) applyShot(parseInt(shot, 10));
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  return { applyShot: applyShot };
})();
