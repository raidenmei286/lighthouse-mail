// The Last Lighthouse Mail — render: both scenes painted in layered canvas
// vector art (gradients, shading, outlines), plus props, hotspot glints,
// hover glow and the lighthouse beam.
window.LLM = window.LLM || {};

LLM.render = (function () {
  const W = 1280, H = 720;

  function rnd(n) { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function ell(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); }

  // ---------- shared props ----------
  function drawOilCan(ctx, x, y, tilt) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt || 0);
    ctx.fillStyle = '#7a4a3a';
    rr(ctx, -16, -20, 32, 24, 4); ctx.fill();
    const g = ctx.createLinearGradient(-16, 0, 16, 0);
    g.addColorStop(0, 'rgba(255,220,180,0.25)'); g.addColorStop(0.5, 'rgba(255,220,180,0)'); g.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = g; rr(ctx, -16, -20, 32, 24, 4); ctx.fill();
    ctx.strokeStyle = '#3c2318'; ctx.lineWidth = 2; rr(ctx, -16, -20, 32, 24, 4); ctx.stroke();
    ctx.fillStyle = '#8a5a44';
    ctx.beginPath(); ctx.moveTo(10, -18); ctx.lineTo(30, -30); ctx.lineTo(33, -25); ctx.lineTo(15, -12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3c2318'; ctx.stroke();
    ctx.strokeStyle = '#54382a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-2, -22, 9, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawCrab(ctx, x, y) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#c4452b';
    ell(ctx, 0, 0, 16, 10); ctx.fill();
    ctx.strokeStyle = '#93301c'; ctx.lineWidth = 2; ell(ctx, 0, 0, 16, 10); ctx.stroke();
    ctx.fillStyle = '#e0583a';
    ell(ctx, -20, -8, 8, 6); ctx.fill(); ell(ctx, 20, -8, 8, 6); ctx.fill();
    ctx.strokeStyle = '#93301c'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(s * 12, 4 + i * 2); ctx.lineTo(s * (20 + i * 3), 10 + i * 3); ctx.stroke();
    }
    ctx.fillStyle = '#1c1410';
    ell(ctx, -5, -9, 2, 3.4); ctx.fill(); ell(ctx, 5, -9, 2, 3.4); ctx.fill();
    ctx.restore();
  }

  function glint(ctx, x, y, t) {
    const p = 0.6 + 0.4 * Math.sin(t * 3.2 + x);
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.55 + 0.45 * p;
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2;
    const r = 7 + 2.5 * p;
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.quadraticCurveTo(1.5, -1.5, r, 0); ctx.quadraticCurveTo(1.5, 1.5, 0, r);
    ctx.quadraticCurveTo(-1.5, 1.5, -r, 0); ctx.quadraticCurveTo(-1.5, -1.5, 0, -r);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,233,168,0.85)';
    ctx.beginPath(); ctx.arc(0, 0, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function hoverGlow(ctx) {
    const G = LLM.G;
    if (!G.hover) return;
    const hs = LLM.hotspotById(G.hover);
    if (!hs) return;
    ctx.save();
    ctx.fillStyle = 'rgba(255,220,130,0.13)';
    ctx.strokeStyle = 'rgba(255,220,130,0.55)';
    ctx.lineWidth = 2;
    rr(ctx, hs.x, hs.y, hs.w, hs.h, 12); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function glintsFor(ctx, scene) {
    const F = LLM.G.flags, t = LLM.G.time;
    const list = LLM.scenes[scene].hotspots;
    for (const hs of list) {
      let active = false;
      if (scene === 'jetty') {
        active = hs.id === 'post' || hs.id === 'door' || hs.id === 'bell'
          || (hs.id === 'boat' && !F.hookTaken)
          || (hs.id === 'crate' && !F.crackerTaken)
          || (hs.id === 'oilcan' && F.oilDropped && !F.oilTaken)
          || (hs.id === 'tidepool' && !F.keyTaken);
      } else {
        active = hs.id === 'lamp' || (hs.id === 'cabinet' && !F.matchesSeen);
      }
      if (active && hs.glint) glint(ctx, hs.glint[0], hs.glint[1], t);
    }
  }

  // ---------- scene 1: the jetty ----------
  function drawJetty(ctx) {
    const G = LLM.G, F = G.flags, t = G.time;
    // dusk sky
    let g = ctx.createLinearGradient(0, 0, 0, 460);
    g.addColorStop(0, '#232c52'); g.addColorStop(0.45, '#5c4470');
    g.addColorStop(0.78, '#c96a5e'); g.addColorStop(1, '#eda06b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 470);
    // sun glow low over the sea
    let sun = ctx.createRadialGradient(700, 452, 8, 700, 452, 300);
    sun.addColorStop(0, 'rgba(255,196,110,0.85)'); sun.addColorStop(0.25, 'rgba(255,160,90,0.35)'); sun.addColorStop(1, 'rgba(255,160,90,0)');
    ctx.fillStyle = sun; ctx.fillRect(380, 130, 640, 340);
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath(); ctx.arc(700, 448, 26, 0, Math.PI * 2); ctx.fill();
    // clouds: soft dark violet shapes
    ctx.fillStyle = 'rgba(43,36,74,0.55)';
    for (const c of [[180, 92, 150, 22], [420, 60, 190, 26], [880, 110, 170, 20], [1080, 60, 130, 18], [620, 140, 120, 15]]) {
      ell(ctx, c[0], c[1], c[2], c[3]); ctx.fill();
      ell(ctx, c[0] + c[2] * 0.4, c[1] + 8, c[2] * 0.6, c[3] * 0.7); ctx.fill();
    }
    ctx.fillStyle = 'rgba(238,150,110,0.35)';
    for (const c of [[180, 108], [420, 78], [880, 126]]) { ell(ctx, c[0], c[1], 120, 7); ctx.fill(); }

    // sea
    g = ctx.createLinearGradient(0, 440, 0, 720);
    g.addColorStop(0, '#4a5f83'); g.addColorStop(0.25, '#33506e'); g.addColorStop(1, '#16283f');
    ctx.fillStyle = g; ctx.fillRect(0, 440, W, 280);
    // sun path sparkle
    for (let i = 0; i < 90; i++) {
      const sx = 700 + (rnd(i * 3) - 0.5) * (60 + i * 3.4);
      const sy = 452 + rnd(i * 7) * 190;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + i * 1.3));
      ctx.fillStyle = 'rgba(255,205,130,' + (0.5 * tw).toFixed(3) + ')';
      ctx.fillRect(sx, sy, 8 + rnd(i) * 16, 2);
    }
    ctx.strokeStyle = 'rgba(190,215,235,0.20)'; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const wy = 470 + i * 20 + Math.sin(t * 1.2 + i) * 2;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 64) ctx.lineTo(x, wy + Math.sin(x * 0.02 + t * 1.4 + i * 2.1) * 3);
      ctx.stroke();
    }
    // fog bank on the left horizon
    for (let i = 0; i < 7; i++) {
      const fx = 40 + i * 55, fy = 428 + Math.sin(t * 0.4 + i) * 3;
      const fg = ctx.createRadialGradient(fx, fy, 4, fx, fy, 90);
      fg.addColorStop(0, 'rgba(226,232,238,0.34)'); fg.addColorStop(1, 'rgba(226,232,238,0)');
      ctx.fillStyle = fg; ctx.fillRect(fx - 90, fy - 60, 180, 120);
    }

    // beam (behind the tower's top, over sky and sea) once lit
    if (F.lampLit) drawBeam(ctx);

    // rocks on the right
    ctx.fillStyle = '#2c3040';
    ctx.beginPath();
    ctx.moveTo(930, 720); ctx.lineTo(945, 520); ctx.lineTo(1010, 470); ctx.lineTo(1090, 500);
    ctx.lineTo(1160, 460); ctx.lineTo(1240, 500); ctx.lineTo(1280, 480); ctx.lineTo(1280, 720);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,170,120,0.13)';
    ctx.beginPath(); ctx.moveTo(945, 520); ctx.lineTo(1010, 470); ctx.lineTo(1090, 500); ctx.lineTo(1030, 520); ctx.lineTo(970, 560); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#22263400';

    drawLighthouse(ctx);

    // stone path from jetty to the lighthouse door
    ctx.fillStyle = '#3a3f52';
    ctx.beginPath(); ctx.moveTo(960, 640); ctx.lineTo(1130, 640); ctx.lineTo(1150, 690); ctx.lineTo(940, 690); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(230,190,150,0.10)';
    for (let i = 0; i < 5; i++) { ell(ctx, 985 + i * 38, 662 + (i % 2) * 10, 17, 6); ctx.fill(); }

    // jetty planks
    const jg = ctx.createLinearGradient(0, 520, 0, 680);
    jg.addColorStop(0, '#6e4f30'); jg.addColorStop(1, '#4a331e');
    ctx.fillStyle = jg;
    ctx.beginPath();
    ctx.moveTo(80, 545); ctx.lineTo(985, 528); ctx.lineTo(1010, 668); ctx.lineTo(60, 690);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,18,8,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i <= 10; i++) {
      const px = 74 + i * 92;
      ctx.beginPath(); ctx.moveTo(px, 542 - i * 1.6); ctx.lineTo(px - 8, 682); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(80, 545); ctx.lineTo(985, 528); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,205,140,0.16)';
    ctx.beginPath(); ctx.moveTo(80, 552); ctx.lineTo(985, 535); ctx.stroke();
    // jetty posts into the water
    ctx.fillStyle = '#3c2817';
    for (const px of [120, 420, 760, 960]) ctx.fillRect(px, 640, 16, 60);

    drawSmallBoat(ctx);
    drawCrates(ctx);
    drawGullPost(ctx);
    drawFogBell(ctx);
    drawTidePool(ctx);
    if (F.oilDropped && !F.oilTaken) drawOilCan(ctx, 622, 580, 0);
    if (G.ended || G.boatX > -340) drawMailBoat(ctx);

    hoverGlow(ctx);
    glintsFor(ctx, 'jetty');
  }

  function drawBeam(ctx) {
    const G = LLM.G;
    const ox = 1088, oy = 162;
    const a = Math.sin(G.time * 0.55) * 0.62 - 0.25;
    ctx.save();
    for (const dir of [0, Math.PI]) {
      const ang = a + dir + Math.PI; // sweep mostly out to sea (left)
      const len = 1150;
      const spread = 0.16;
      const grad = ctx.createLinearGradient(ox, oy, ox + Math.cos(ang) * len, oy + Math.sin(ang) * len);
      grad.addColorStop(0, 'rgba(255,226,150,0.34)');
      grad.addColorStop(1, 'rgba(255,226,150,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(ang - spread) * len, oy + Math.sin(ang - spread) * len);
      ctx.lineTo(ox + Math.cos(ang + spread) * len, oy + Math.sin(ang + spread) * len);
      ctx.closePath(); ctx.fill();
    }
    const glow = ctx.createRadialGradient(ox, oy, 4, ox, oy, 120);
    glow.addColorStop(0, 'rgba(255,230,160,0.8)'); glow.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = glow; ctx.fillRect(ox - 120, oy - 120, 240, 240);
    ctx.restore();
  }

  function drawLighthouse(ctx) {
    const F = LLM.G.flags;
    const cx = 1088;
    // tower: tapered, white with red bands, shaded on the right
    const tower = ctx.createLinearGradient(cx - 62, 0, cx + 62, 0);
    tower.addColorStop(0, '#f4ead8'); tower.addColorStop(0.62, '#e6dbc4'); tower.addColorStop(1, '#b7a888');
    ctx.fillStyle = tower;
    ctx.beginPath();
    ctx.moveTo(cx - 60, 500); ctx.lineTo(cx - 38, 205); ctx.lineTo(cx + 38, 205); ctx.lineTo(cx + 60, 500);
    ctx.closePath(); ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 60, 500); ctx.lineTo(cx - 38, 205); ctx.lineTo(cx + 38, 205); ctx.lineTo(cx + 60, 500);
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#b3402f';
    ctx.fillRect(cx - 70, 268, 140, 52);
    ctx.fillRect(cx - 70, 392, 140, 56);
    ctx.fillStyle = 'rgba(90,30,20,0.25)';
    ctx.fillRect(cx + 18, 200, 60, 305);
    ctx.restore();
    ctx.strokeStyle = 'rgba(60,48,38,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 60, 500); ctx.lineTo(cx - 38, 205); ctx.lineTo(cx + 38, 205); ctx.lineTo(cx + 60, 500); ctx.stroke();
    // a small window halfway up
    ctx.fillStyle = '#31435c';
    rr(ctx, cx - 10, 336, 20, 28, 6); ctx.fill();
    ctx.strokeStyle = '#20242e'; ctx.stroke();
    // gallery + lamp room
    ctx.fillStyle = '#333a48';
    ctx.fillRect(cx - 52, 190, 104, 12);
    ctx.strokeStyle = '#22262f'; ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) { const rx = cx - 46 + i * 18; ctx.beginPath(); ctx.moveTo(rx, 190); ctx.lineTo(rx, 172); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(cx - 52, 172); ctx.lineTo(cx + 52, 172); ctx.stroke();
    // glass
    if (F.lampLit) {
      ctx.fillStyle = '#ffd968';
      rr(ctx, cx - 34, 122, 68, 52, 6); ctx.fill();
      ctx.fillStyle = '#fff3c0';
      rr(ctx, cx - 18, 130, 36, 36, 5); ctx.fill();
    } else {
      const glass = ctx.createLinearGradient(cx - 34, 122, cx + 34, 174);
      glass.addColorStop(0, '#3d5a76'); glass.addColorStop(0.5, '#1d2c40'); glass.addColorStop(1, '#141f30');
      ctx.fillStyle = glass;
      rr(ctx, cx - 34, 122, 68, 52, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(190,215,240,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 20, 168); ctx.lineTo(cx + 4, 128); ctx.stroke();
    }
    ctx.strokeStyle = '#22262f'; ctx.lineWidth = 3;
    rr(ctx, cx - 34, 122, 68, 52, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, 122); ctx.lineTo(cx, 174); ctx.stroke();
    // oil can on the balcony ledge, until Post knocks it down
    if (!LLM.G.flags.crackerGiven) drawOilCan(ctx, cx - 62, 196, 0);
    // dome cap
    ctx.fillStyle = '#a03428';
    ctx.beginPath(); ctx.moveTo(cx - 38, 122); ctx.quadraticCurveTo(cx, 84, cx + 38, 122); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,20,14,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#7e2a20';
    ctx.beginPath(); ctx.arc(cx, 88, 5, 0, Math.PI * 2); ctx.fill();
    // door
    ctx.fillStyle = '#4a3220';
    rr(ctx, 1054, 428, 68, 118, 8); ctx.fill();
    const dg = ctx.createLinearGradient(1054, 0, 1122, 0);
    dg.addColorStop(0, 'rgba(255,210,150,0.14)'); dg.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = dg; rr(ctx, 1054, 428, 68, 118, 8); ctx.fill();
    ctx.strokeStyle = '#2a1c10'; ctx.lineWidth = 3; rr(ctx, 1054, 428, 68, 118, 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,12,6,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(1088, 432); ctx.lineTo(1088, 542); ctx.stroke();
    ctx.fillStyle = LLM.G.flags.doorUnlocked ? '#ffd968' : '#c9a44e';
    ctx.beginPath(); ctx.arc(1108, 492, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6d5730'; ctx.stroke();
  }

  function drawSmallBoat(ctx) {
    const F = LLM.G.flags, t = LLM.G.time;
    const bob = Math.sin(t * 1.3) * 3;
    ctx.save(); ctx.translate(150, 512 + bob); ctx.rotate(Math.sin(t * 0.9) * 0.015);
    // hull
    const hull = ctx.createLinearGradient(0, -20, 0, 34);
    hull.addColorStop(0, '#7c4a2d'); hull.addColorStop(1, '#4c2c17');
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(-105, -16); ctx.lineTo(105, -16); ctx.lineTo(76, 30); ctx.lineTo(-80, 30);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2e1a0c'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#a5763f'; ctx.fillRect(-105, -24, 210, 9);
    ctx.strokeStyle = '#2e1a0c'; ctx.strokeRect(-105, -24, 210, 9);
    ctx.strokeStyle = 'rgba(30,16,6,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-92, 4); ctx.lineTo(92, 4); ctx.stroke();
    // mast + furled sail
    ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(6, -22); ctx.lineTo(6, -104); ctx.stroke();
    ctx.fillStyle = '#ddd2ba';
    ctx.beginPath(); ctx.moveTo(10, -100); ctx.lineTo(58, -30); ctx.lineTo(10, -30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,74,50,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    // the boat hook, leaning in the boat until taken
    if (!F.hookTaken) {
      ctx.strokeStyle = '#6d4a26'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-58, 8); ctx.lineTo(-16, -52); ctx.stroke();
      ctx.strokeStyle = '#9aa4ae'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-16, -52); ctx.quadraticCurveTo(-4, -58, -6, -44); ctx.stroke();
    }
    ctx.restore();
    // mooring rope to the jetty
    ctx.strokeStyle = 'rgba(40,26,14,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(238, 520 + bob); ctx.quadraticCurveTo(280, 540, 300, 556); ctx.stroke();
  }

  function drawCrates(ctx) {
    const F = LLM.G.flags;
    function crate(x, y, s, open) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
      const g = ctx.createLinearGradient(0, -46, 0, 0);
      g.addColorStop(0, '#9a6c3c'); g.addColorStop(1, '#6e4a26');
      ctx.fillStyle = g; ctx.fillRect(-42, -46, 84, 46);
      ctx.strokeStyle = '#3f2812'; ctx.lineWidth = 3; ctx.strokeRect(-42, -46, 84, 46);
      ctx.strokeStyle = 'rgba(50,30,12,0.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-42, -30); ctx.lineTo(42, -30); ctx.moveTo(-42, -14); ctx.lineTo(42, -14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-42, -46); ctx.lineTo(42, 0); ctx.moveTo(42, -46); ctx.lineTo(-42, 0); ctx.stroke();
      if (open) {
        ctx.fillStyle = '#7c552e';
        ctx.save(); ctx.translate(-42, -46); ctx.rotate(-0.7);
        ctx.fillRect(0, -8, 84, 9); ctx.strokeStyle = '#3f2812'; ctx.strokeRect(0, -8, 84, 9);
        ctx.restore();
        ctx.fillStyle = '#c8b490'; // packing straw
        ell(ctx, 0, -44, 30, 7); ctx.fill();
        if (!F.crackerTaken) { // the fish cracker packet
          ctx.save(); ctx.translate(6, -58); ctx.rotate(0.18);
          ctx.fillStyle = '#d8542e'; rr(ctx, -17, -11, 34, 22, 4); ctx.fill();
          ctx.strokeStyle = '#8f2f16'; ctx.lineWidth = 2; rr(ctx, -17, -11, 34, 22, 4); ctx.stroke();
          ctx.fillStyle = '#ffe9b0';
          ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(2, -5); ctx.lineTo(2, 5); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.arc(6, 0, 3.4, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      } else {
        ctx.fillStyle = '#86602f'; ctx.fillRect(-42, -54, 84, 9);
        ctx.strokeStyle = '#3f2812'; ctx.strokeRect(-42, -54, 84, 9);
      }
      ctx.restore();
    }
    crate(388, 552, 1, F.crateOpened);
    crate(452, 560, 0.78, false);
  }

  function drawGullPost(ctx) {
    ctx.fillStyle = '#4c3420';
    ctx.fillRect(208, 372, 26, 168);
    const g = ctx.createLinearGradient(208, 0, 234, 0);
    g.addColorStop(0, 'rgba(255,210,150,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = g; ctx.fillRect(208, 372, 26, 168);
    ctx.strokeStyle = '#2c1c0e'; ctx.lineWidth = 2; ctx.strokeRect(208, 372, 26, 168);
    ctx.fillStyle = '#5f4226'; ell(ctx, 221, 374, 20, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(30,18,8,0.7)';
    ctx.beginPath(); ctx.moveTo(208, 420); ctx.lineTo(234, 414); ctx.moveTo(208, 480); ctx.lineTo(234, 486); ctx.stroke();
  }

  function drawFogBell(ctx) {
    const t = LLM.G.time;
    const rung = LLM.G.flags.bellRung > 0;
    const swing = rung ? Math.sin(t * 2.2) * 0.05 : 0;
    ctx.fillStyle = '#4c3420';
    ctx.fillRect(872, 396, 12, 128); ctx.fillRect(944, 396, 12, 128);
    ctx.fillRect(862, 384, 104, 13);
    ctx.strokeStyle = '#2c1c0e'; ctx.lineWidth = 2;
    ctx.strokeRect(872, 396, 12, 128); ctx.strokeRect(944, 396, 12, 128); ctx.strokeRect(862, 384, 104, 13);
    ctx.save(); ctx.translate(914, 398); ctx.rotate(swing);
    ctx.strokeStyle = '#2c1c0e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 12); ctx.stroke();
    const bell = ctx.createLinearGradient(-20, 0, 20, 0);
    bell.addColorStop(0, '#e8c268'); bell.addColorStop(0.5, '#c39a3a'); bell.addColorStop(1, '#8a6a24');
    ctx.fillStyle = bell;
    ctx.beginPath();
    ctx.moveTo(-5, 12); ctx.quadraticCurveTo(-6, 34, -19, 48);
    ctx.lineTo(19, 48); ctx.quadraticCurveTo(6, 34, 5, 12);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5f4712'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#6d5216'; ell(ctx, 0, 52, 6, 4); ctx.fill();
    ctx.restore();
    // rope
    ctx.strokeStyle = 'rgba(60,40,18,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(950, 400); ctx.quadraticCurveTo(962, 450, 954, 492); ctx.stroke();
  }

  function drawTidePool(ctx) {
    const F = LLM.G.flags, t = LLM.G.time;
    // rocks
    ctx.fillStyle = '#2e3242';
    ctx.beginPath();
    ctx.moveTo(0, 720); ctx.lineTo(0, 606); ctx.lineTo(60, 584); ctx.lineTo(150, 596);
    ctx.lineTo(232, 588); ctx.lineTo(248, 650); ctx.lineTo(230, 720);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,180,130,0.10)';
    ctx.beginPath(); ctx.moveTo(0, 606); ctx.lineTo(60, 584); ctx.lineTo(150, 596); ctx.lineTo(120, 616); ctx.lineTo(30, 622); ctx.closePath(); ctx.fill();
    // the pool itself
    const pg = ctx.createRadialGradient(118, 646, 6, 118, 646, 86);
    pg.addColorStop(0, '#3f7d96'); pg.addColorStop(0.7, '#27536b'); pg.addColorStop(1, '#17334a');
    ctx.fillStyle = pg; ell(ctx, 118, 646, 88, 34); ctx.fill();
    ctx.strokeStyle = 'rgba(160,210,230,0.4)'; ctx.lineWidth = 2;
    ell(ctx, 118, 646, 88, 34); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,235,250,0.35)';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(118, 646, 30 + i * 18 + Math.sin(t * 1.6 + i * 2) * 3, 11 + i * 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // starfish + shells for charm
    ctx.fillStyle = '#e07840';
    ctx.save(); ctx.translate(52, 668); ctx.rotate(0.5);
    for (let i = 0; i < 5; i++) { ctx.rotate(Math.PI * 2 / 5); ctx.beginPath(); ctx.ellipse(0, -8, 3.4, 8, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    drawCrab(ctx, 196, 622);
    // the brass key, glinting under the water until fished out
    if (!F.keyTaken) {
      ctx.save(); ctx.translate(108, 652); ctx.rotate(0.6);
      ctx.strokeStyle = '#e8c268'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, 4); ctx.lineTo(20, 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(15, 11); ctx.lineTo(20, 8); ctx.moveTo(18, 15); ctx.lineTo(23, 12); ctx.stroke();
      ctx.restore();
      glint(ctx, 116, 640, t);
    }
  }

  function drawMailBoat(ctx) {
    const G = LLM.G, t = G.time;
    const bob = Math.sin(t * 1.1) * 3;
    ctx.save(); ctx.translate(G.boatX + 170, 520 + bob);
    const hull = ctx.createLinearGradient(0, -10, 0, 44);
    hull.addColorStop(0, '#33566e'); hull.addColorStop(1, '#1d3247');
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(-150, -12); ctx.lineTo(150, -12); ctx.lineTo(112, 42); ctx.lineTo(-118, 42);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#101e2c'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#c8452c'; ctx.fillRect(-150, -21, 300, 10);
    ctx.strokeStyle = '#101e2c'; ctx.strokeRect(-150, -21, 300, 10);
    // cabin
    ctx.fillStyle = '#e8dfc8'; ctx.fillRect(-34, -58, 74, 38);
    ctx.strokeStyle = '#5a4c34'; ctx.lineWidth = 2.5; ctx.strokeRect(-34, -58, 74, 38);
    ctx.fillStyle = '#31435c'; ctx.fillRect(-20, -48, 20, 18); ctx.fillRect(12, -48, 20, 18);
    ctx.fillStyle = '#7e2a20'; ctx.fillRect(-40, -66, 86, 9);
    // mast + sail with MAIL painted on
    ctx.strokeStyle = '#4c3420'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(66, -20); ctx.lineTo(66, -138); ctx.stroke();
    ctx.fillStyle = '#efe6cf';
    ctx.beginPath(); ctx.moveTo(70, -134); ctx.lineTo(138, -34); ctx.lineTo(70, -34); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,74,50,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#33566e';
    ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.save(); ctx.translate(88, -66); ctx.rotate(0.0); ctx.fillText('MAIL', 0, 0); ctx.restore();
    // crates of post on deck
    ctx.fillStyle = '#9a6c3c'; ctx.fillRect(-128, -38, 34, 26); ctx.fillRect(-122, -60, 26, 22);
    ctx.strokeStyle = '#3f2812'; ctx.lineWidth = 2; ctx.strokeRect(-128, -38, 34, 26); ctx.strokeRect(-122, -60, 26, 22);
    ctx.restore();
    // wake
    ctx.strokeStyle = 'rgba(200,230,245,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(G.boatX + 10, 566); ctx.quadraticCurveTo(G.boatX - 60, 574, G.boatX - 130, 566); ctx.stroke();
  }

  // ---------- scene 2: the lamp room ----------
  function drawLampRoom(ctx) {
    const G = LLM.G, F = G.flags, t = G.time;
    // wooden wall
    const wg = ctx.createLinearGradient(0, 0, 0, 720);
    wg.addColorStop(0, '#4a3421'); wg.addColorStop(0.6, '#3c2a1a'); wg.addColorStop(1, '#2a1d12');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(16,9,4,0.5)'; ctx.lineWidth = 2;
    for (let x = 40; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 560); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,200,130,0.05)'; ctx.fillRect(0, 0, W, 200);
    // floor boards
    const fg = ctx.createLinearGradient(0, 540, 0, 720);
    fg.addColorStop(0, '#5a4026'); fg.addColorStop(1, '#332416');
    ctx.fillStyle = fg; ctx.fillRect(0, 540, W, 180);
    ctx.strokeStyle = 'rgba(16,9,4,0.45)';
    for (let y = 566; y < 720; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // rug
    ctx.fillStyle = '#6e2f28'; ell(ctx, 640, 616, 240, 30); ctx.fill();
    ctx.strokeStyle = '#c9a44e'; ctx.lineWidth = 3; ell(ctx, 640, 616, 224, 25); ctx.stroke();
    ctx.strokeStyle = 'rgba(201,164,78,0.5)'; ctx.lineWidth = 2; ell(ctx, 640, 616, 190, 19); ctx.stroke();

    drawLampWindow(ctx);
    drawCabinet(ctx);
    drawLampDoor(ctx);
    drawLamp(ctx);

    // oil pour animation: the can tips over the lamp's filler cap
    if (G.pourAnim > 0) {
      drawOilCan(ctx, 566, 268, -0.7);
      ctx.strokeStyle = 'rgba(240,200,90,0.8)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(586, 282); ctx.lineTo(600, 316); ctx.stroke();
    }

    hoverGlow(ctx);
    glintsFor(ctx, 'lamp');
  }

  function drawLampWindow(ctx) {
    const t = LLM.G.time;
    // round window, fog beyond
    ctx.fillStyle = '#20242e';
    ctx.beginPath(); ctx.arc(945, 205, 108, 0, Math.PI * 2); ctx.fill();
    const fog = ctx.createRadialGradient(945, 190, 10, 945, 205, 105);
    fog.addColorStop(0, '#aebfc9'); fog.addColorStop(0.7, '#7d929f'); fog.addColorStop(1, '#5b7180');
    ctx.fillStyle = fog;
    ctx.beginPath(); ctx.arc(945, 205, 96, 0, Math.PI * 2); ctx.fill();
    // drifting fog shapes + a hint of sea below
    ctx.fillStyle = 'rgba(240,246,248,0.35)';
    for (let i = 0; i < 4; i++) {
      const fx = 890 + i * 42 + Math.sin(t * 0.3 + i * 1.7) * 12;
      ell(ctx, fx, 176 + i * 16, 52, 13); ctx.fill();
    }
    ctx.fillStyle = 'rgba(38,64,86,0.55)';
    ctx.save();
    ctx.beginPath(); ctx.arc(945, 205, 96, 0, Math.PI * 2); ctx.clip();
    ctx.fillRect(849, 268, 192, 33);
    ctx.restore();
    // frame + cross bars
    ctx.strokeStyle = '#20242e'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(945, 205, 102, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(945, 103); ctx.lineTo(945, 307); ctx.moveTo(843, 205); ctx.lineTo(1047, 205); ctx.stroke();
    ctx.fillStyle = '#c9a44e';
    ctx.beginPath(); ctx.arc(945, 205, 7, 0, Math.PI * 2); ctx.fill();
  }

  function drawCabinet(ctx) {
    const F = LLM.G.flags;
    const g = ctx.createLinearGradient(118, 0, 313, 0);
    g.addColorStop(0, '#6d4a26'); g.addColorStop(1, '#4a3016');
    ctx.fillStyle = g; ctx.fillRect(118, 330, 195, 232);
    ctx.strokeStyle = '#2c1c0c'; ctx.lineWidth = 3; ctx.strokeRect(118, 330, 195, 232);
    ctx.fillStyle = '#7c552e'; ctx.fillRect(108, 316, 215, 16);
    ctx.strokeStyle = '#2c1c0c'; ctx.strokeRect(108, 316, 215, 16);
    // doors
    ctx.strokeStyle = 'rgba(30,18,8,0.7)'; ctx.lineWidth = 2;
    ctx.strokeRect(132, 348, 78, 196); ctx.strokeRect(222, 348, 78, 196);
    ctx.beginPath(); ctx.moveTo(215, 348); ctx.lineTo(215, 544); ctx.stroke();
    ctx.fillStyle = '#c9a44e';
    ctx.beginPath(); ctx.arc(204, 450, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(228, 450, 5, 0, Math.PI * 2); ctx.fill();
    if (F.matchesSeen) { // doors left ajar: matches and jars inside
      ctx.fillStyle = '#241708';
      ctx.fillRect(136, 352, 70, 188);
      ctx.fillStyle = '#d8542e'; ctx.fillRect(146, 380, 22, 30);
      ctx.fillStyle = '#f3e9d2'; ctx.fillRect(146, 380, 22, 8);
      ctx.fillStyle = '#8fa8b8'; ctx.fillRect(176, 372, 16, 38);
      ctx.fillStyle = '#c9a44e'; ctx.fillRect(146, 440, 44, 26);
      ctx.strokeStyle = 'rgba(20,12,6,0.8)'; ctx.strokeRect(146, 440, 44, 26);
    }
    // on top: a jar, a stack of logbooks, a spare wick roll
    ctx.fillStyle = '#9db8a4'; rr(ctx, 140, 282, 30, 34, 6); ctx.fill();
    ctx.strokeStyle = '#43584a'; ctx.lineWidth = 2; rr(ctx, 140, 282, 30, 34, 6); ctx.stroke();
    ctx.fillStyle = '#7e2a20'; ctx.fillRect(196, 292, 52, 10); ctx.fillRect(198, 280, 48, 10);
    ctx.fillStyle = '#33566e'; ctx.fillRect(200, 268, 44, 10);
    ctx.strokeStyle = 'rgba(20,12,6,0.6)';
    ctx.strokeRect(196, 292, 52, 10); ctx.strokeRect(200, 268, 44, 10);
    ctx.fillStyle = '#e8dfc8'; ell(ctx, 282, 300, 16, 12); ctx.fill();
    ctx.strokeStyle = '#8a7a54'; ctx.stroke();
  }

  function drawLampDoor(ctx) {
    // the way back down: an arched door with iron hinges
    ctx.fillStyle = '#54381e';
    ctx.beginPath();
    ctx.moveTo(1058, 575); ctx.lineTo(1058, 360);
    ctx.quadraticCurveTo(1058, 292, 1117, 292);
    ctx.quadraticCurveTo(1176, 292, 1176, 360);
    ctx.lineTo(1176, 575); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(1058, 0, 1176, 0);
    g.addColorStop(0, 'rgba(255,210,150,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.32)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(1058, 575); ctx.lineTo(1058, 360);
    ctx.quadraticCurveTo(1058, 292, 1117, 292);
    ctx.quadraticCurveTo(1176, 292, 1176, 360);
    ctx.lineTo(1176, 575); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#241708'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(20,12,6,0.55)'; ctx.lineWidth = 2;
    for (const px of [1084, 1117, 1150]) { ctx.beginPath(); ctx.moveTo(px, 330); ctx.lineTo(px, 570); ctx.stroke(); }
    ctx.fillStyle = '#2c3038';
    ctx.fillRect(1058, 380, 26, 8); ctx.fillRect(1058, 500, 26, 8);
    ctx.fillStyle = '#c9a44e';
    ctx.beginPath(); ctx.arc(1148, 452, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6d5730'; ctx.lineWidth = 2; ctx.stroke();
    // hanging oilskin + hook on the wall beside the door
    ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(1010, 330); ctx.lineTo(1010, 344); ctx.stroke();
    ctx.fillStyle = '#c78f1f';
    ctx.beginPath();
    ctx.moveTo(1000, 344);
    ctx.quadraticCurveTo(1010, 334, 1020, 344);
    ctx.lineTo(1028, 372); ctx.lineTo(1031, 422); ctx.lineTo(989, 422); ctx.lineTo(992, 372);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,58,10,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1010, 348); ctx.lineTo(1010, 420); ctx.stroke();
    ctx.fillStyle = '#5a3c10';
    ctx.beginPath(); ctx.arc(1010, 366, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1010, 384, 2, 0, Math.PI * 2); ctx.fill();
  }

  function drawLamp(ctx) {
    const F = LLM.G.flags, t = LLM.G.time;
    const cx = 640;
    // warm bloom behind the lamp even unlit (lantern-light from Wren), huge when lit
    if (F.lampLit) {
      const bloom = ctx.createRadialGradient(cx, 300, 20, cx, 300, 430);
      bloom.addColorStop(0, 'rgba(255,214,110,0.55)');
      bloom.addColorStop(0.5, 'rgba(255,180,80,0.18)');
      bloom.addColorStop(1, 'rgba(255,180,80,0)');
      ctx.fillStyle = bloom; ctx.fillRect(140, 0, 1000, 700);
    }
    // pedestal
    const pg = ctx.createLinearGradient(cx - 70, 0, cx + 70, 0);
    pg.addColorStop(0, '#3d434f'); pg.addColorStop(0.5, '#59616f'); pg.addColorStop(1, '#262b34');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo(cx - 58, 580); ctx.lineTo(cx - 40, 440); ctx.lineTo(cx + 40, 440); ctx.lineTo(cx + 58, 580);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#14181f'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#20242c'; ctx.fillRect(cx - 74, 572, 148, 16);
    ctx.strokeRect(cx - 74, 572, 148, 16);
    ctx.fillStyle = '#c9a44e';
    for (const bx of [-52, 52]) { ctx.beginPath(); ctx.arc(cx + bx, 470, 5, 0, Math.PI * 2); ctx.fill(); }
    // brass fuel tank + filler cap
    const bg = ctx.createLinearGradient(cx - 66, 0, cx + 66, 0);
    bg.addColorStop(0, '#a87c2e'); bg.addColorStop(0.5, '#e8c268'); bg.addColorStop(1, '#7c5a1e');
    ctx.fillStyle = bg; ell(ctx, cx, 428, 68, 26); ctx.fill();
    ctx.strokeStyle = '#54390e'; ctx.lineWidth = 2.5; ell(ctx, cx, 428, 68, 26); ctx.stroke();
    ctx.fillStyle = '#8a6a24'; rr(ctx, cx - 44, 398, 20, 12, 3); ctx.fill();
    ctx.strokeStyle = '#54390e'; ctx.stroke();
    // the lens: a tall glass drum of Fresnel ribs
    if (F.lampLit) {
      const lg = ctx.createRadialGradient(cx, 300, 8, cx, 300, 130);
      lg.addColorStop(0, '#fff6cf'); lg.addColorStop(0.55, '#ffd968'); lg.addColorStop(1, 'rgba(255,170,60,0.25)');
      ctx.fillStyle = lg; rr(ctx, cx - 82, 196, 164, 208, 26); ctx.fill();
    } else {
      const lg = ctx.createLinearGradient(cx - 82, 0, cx + 82, 0);
      lg.addColorStop(0, '#51606e'); lg.addColorStop(0.5, '#2c3a48'); lg.addColorStop(1, '#1a242f');
      ctx.fillStyle = lg; rr(ctx, cx - 82, 196, 164, 208, 26); ctx.fill();
      ctx.fillStyle = 'rgba(200,225,245,0.20)';
      ctx.save(); rr(ctx, cx - 82, 196, 164, 208, 26); ctx.clip();
      ctx.beginPath(); ctx.moveTo(cx - 60, 404); ctx.lineTo(cx + 6, 196); ctx.lineTo(cx + 30, 196); ctx.lineTo(cx - 36, 404); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // lens ribs
    ctx.strokeStyle = F.lampLit ? 'rgba(146,96,20,0.65)' : 'rgba(10,14,20,0.65)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const ry = 226 + i * 38;
      ctx.beginPath(); ctx.moveTo(cx - 80, ry); ctx.lineTo(cx + 80, ry); ctx.stroke();
    }
    for (const rx of [-54, -27, 0, 27, 54]) {
      ctx.beginPath(); ctx.moveTo(cx + rx, 200); ctx.lineTo(cx + rx, 400); ctx.stroke();
    }
    ctx.strokeStyle = '#14181f'; ctx.lineWidth = 4; rr(ctx, cx - 82, 196, 164, 208, 26); ctx.stroke();
    // the burner heart
    if (F.lampLit) {
      const flick = 1 + Math.sin(t * 11) * 0.06 + Math.sin(t * 23) * 0.03;
      ctx.fillStyle = '#fff3c0';
      ctx.beginPath(); ctx.ellipse(cx, 322, 15 * flick, 34 * flick, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffb84e';
      ctx.beginPath(); ctx.ellipse(cx, 336, 9 * flick, 20 * flick, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#39424e'; ell(ctx, cx, 330, 13, 22); ctx.fill();
      ctx.strokeStyle = '#14181f'; ctx.lineWidth = 2; ell(ctx, cx, 330, 13, 22); ctx.stroke();
      ctx.fillStyle = '#14181f'; ctx.fillRect(cx - 3, 292, 6, 22);
    }
    // cap + vent stack
    ctx.fillStyle = '#2c3038';
    ctx.beginPath(); ctx.moveTo(cx - 62, 196); ctx.lineTo(cx + 62, 196); ctx.lineTo(cx + 34, 158); ctx.lineTo(cx - 34, 158); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#10131a'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#22262f'; ctx.fillRect(cx - 13, 118, 26, 42);
    ctx.strokeRect(cx - 13, 118, 26, 42);
    ctx.fillStyle = '#171a20'; ell(ctx, cx, 116, 24, 7); ctx.fill();
    // a soft pool of light on the floor when lit
    if (F.lampLit) {
      ctx.fillStyle = 'rgba(255,205,100,0.13)';
      ell(ctx, cx, 612, 300, 26); ctx.fill();
    }
  }

  function draw(ctx) {
    ctx.clearRect(0, 0, W, H);
    if (LLM.G.scene === 'jetty') drawJetty(ctx);
    else drawLampRoom(ctx);
  }

  return { draw: draw, drawOilCan: drawOilCan };
})();

