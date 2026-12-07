// The Last Lighthouse Mail — characters: Wren the keeper and Post the gull,
// drawn as painted figures with faces, clothes and a small walk cycle.
window.LLM = window.LLM || {};

LLM.chars = (function () {

  function shadow(ctx, x, y, w) {
    ctx.save();
    ctx.fillStyle = 'rgba(8,10,18,0.35)';
    ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Wren: feet at (x, y). face = 1 (right) or -1 (left). walkPhase advances
  // while she walks; lantern swings from her front hand.
  function drawWren(ctx, x, y, face, walkPhase, moving) {
    const swing = moving ? Math.sin(walkPhase) : 0;
    const bob = moving ? Math.abs(Math.sin(walkPhase)) * 3 : Math.sin(LLM.G.time * 1.6) * 0.8;
    const top = y - 118 + bob;
    ctx.save();
    ctx.translate(x, 0);
    ctx.scale(face, 1);
    shadow(ctx, 0, y + 2, 30);

    // legs: dark trousers, swinging boots
    ctx.strokeStyle = '#2e3448';
    ctx.lineWidth = 11; ctx.lineCap = 'round';
    const hipY = top + 74;
    ctx.beginPath(); ctx.moveTo(-6, hipY); ctx.lineTo(-6 + swing * 13, y - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(7, hipY); ctx.lineTo(7 - swing * 13, y - 8); ctx.stroke();
    ctx.fillStyle = '#1d1410';
    ctx.beginPath(); ctx.ellipse(-6 + swing * 13 + 3, y - 4, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(7 - swing * 13 + 3, y - 4, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();

    // oilskin coat: warm yellow, shaded, with a belt and buttons
    const coat = ctx.createLinearGradient(0, top + 30, 0, top + 84);
    coat.addColorStop(0, '#f2c14e'); coat.addColorStop(0.7, '#dfa92f'); coat.addColorStop(1, '#c78f1f');
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-19, top + 34);
    ctx.quadraticCurveTo(-23, top + 66, -17, top + 86);
    ctx.lineTo(19, top + 86);
    ctx.quadraticCurveTo(24, top + 64, 19, top + 34);
    ctx.quadraticCurveTo(0, top + 26, -19, top + 34);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,58,10,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(120,78,16,0.5)';
    ctx.fillRect(-19, top + 66, 38, 4);
    ctx.fillStyle = '#5a3c10';
    ctx.beginPath(); ctx.arc(3, top + 48, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(3, top + 58, 2.2, 0, Math.PI * 2); ctx.fill();

    // back arm
    ctx.strokeStyle = '#d9a52c'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-16, top + 40); ctx.lineTo(-24, top + 62 - swing * 5); ctx.stroke();

    // head: face, hair, sou'wester hat
    const hy = top + 16;
    ctx.fillStyle = '#8a4b2a'; // hair behind
    ctx.beginPath(); ctx.arc(1, hy + 2, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f0bd93'; // face
    ctx.beginPath(); ctx.arc(2, hy, 12.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eaa87e'; // cheek
    ctx.beginPath(); ctx.arc(9, hy + 5, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#26221e'; // eyes
    ctx.beginPath(); ctx.arc(7, hy - 1, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12.5, hy - 1, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 1.6; // brows + nose + mouth
    ctx.beginPath(); ctx.moveTo(4.5, hy - 5); ctx.lineTo(9.5, hy - 5.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10.5, hy + 1); ctx.lineTo(12, hy + 4); ctx.lineTo(10, hy + 4.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, hy + 8); ctx.quadraticCurveTo(9.5, hy + 10, 13, hy + 7.5); ctx.stroke();
    // sou'wester: crown + wide back brim
    ctx.fillStyle = '#e8b93b';
    ctx.beginPath();
    ctx.moveTo(-13, hy - 6);
    ctx.quadraticCurveTo(-12, hy - 20, 2, hy - 20);
    ctx.quadraticCurveTo(15, hy - 20, 15, hy - 7);
    ctx.lineTo(19, hy - 3);
    ctx.quadraticCurveTo(2, hy - 9, -17, hy - 2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,58,10,0.5)'; ctx.lineWidth = 1.6; ctx.stroke();

    // front arm holding the lantern
    const handX = 22, handY = top + 58 + swing * 4;
    ctx.strokeStyle = '#e8b93b'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(16, top + 40); ctx.lineTo(handX, handY); ctx.stroke();
    ctx.fillStyle = '#f0bd93';
    ctx.beginPath(); ctx.arc(handX, handY, 4.5, 0, Math.PI * 2); ctx.fill();
    // lantern: frame, warm glass, glow
    const lx = handX + 3, ly = handY + 6;
    const glow = ctx.createRadialGradient(lx, ly + 10, 2, lx, ly + 10, 30);
    glow.addColorStop(0, 'rgba(255,196,86,0.55)'); glow.addColorStop(1, 'rgba(255,196,86,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly + 10, 30, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(handX, handY + 1); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(lx - 6, ly, 12, 15);
    ctx.strokeStyle = '#2c3038'; ctx.lineWidth = 2;
    ctx.strokeRect(lx - 6, ly, 12, 15);
    ctx.beginPath(); ctx.moveTo(lx - 7, ly); ctx.lineTo(lx + 7, ly); ctx.stroke();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(lx, ly + 8, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Post: a seagull with opinions. Sits at (x, y) = feet on his perch.
  // opts: flap (0..1 wing raise), letter (holding the mail), blink phase.
  function drawPost(ctx, x, y, opts) {
    opts = opts || {};
    ctx.save();
    ctx.translate(x, y);
    // feet
    ctx.strokeStyle = '#e8873a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-7, -8); ctx.lineTo(-7, 0); ctx.moveTo(6, -8); ctx.lineTo(6, 0); ctx.stroke();
    // tail
    ctx.fillStyle = '#dfe6ec';
    ctx.beginPath();
    ctx.moveTo(-24, -26); ctx.lineTo(-44, -18); ctx.lineTo(-42, -10); ctx.lineTo(-22, -16);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(90,105,120,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
    // body
    const body = ctx.createLinearGradient(0, -52, 0, -6);
    body.addColorStop(0, '#ffffff'); body.addColorStop(1, '#cfd9e0');
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.ellipse(0, -28, 30, 21, -0.12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,105,120,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
    // wing: grey, lifts when flapping
    const lift = (opts.flap || 0) * 16;
    ctx.fillStyle = '#aebfcc';
    ctx.beginPath();
    ctx.moveTo(-16, -38);
    ctx.quadraticCurveTo(6, -50 - lift, 22, -34 - lift * 0.4);
    ctx.quadraticCurveTo(4, -24, -14, -26);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,85,100,0.6)'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(70,85,100,0.35)';
    ctx.beginPath(); ctx.moveTo(-10, -33); ctx.quadraticCurveTo(4, -38, 16, -32); ctx.stroke();
    // neck + head
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.ellipse(24, -44, 13, 12, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(27, -52, 11, 0, Math.PI * 2); ctx.fill();
    // eye: bright, ringed, judgemental
    const blink = (Math.sin(LLM.G.time * 0.7) > 0.985) ? 0.15 : 1;
    ctx.fillStyle = '#f4f7f9';
    ctx.beginPath(); ctx.arc(31, -54, 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c2733';
    ctx.beginPath(); ctx.ellipse(31.5, -54, 2.4, 2.4 * blink, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(32.3, -54.8, 0.9, 0, Math.PI * 2); ctx.fill();
    // beak: long, orange, with a red spot — or holding the letter
    if (opts.letter) {
      ctx.fillStyle = '#f7f1de';
      ctx.save(); ctx.translate(38, -44); ctx.rotate(0.16);
      ctx.fillRect(0, -8, 26, 16);
      ctx.strokeStyle = '#b09b62'; ctx.lineWidth = 1.4; ctx.strokeRect(0, -8, 26, 16);
      ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(13, 2); ctx.lineTo(26, -8); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#f09a3e';
      ctx.beginPath(); ctx.moveTo(36, -50); ctx.lineTo(46, -47); ctx.lineTo(36, -44); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#f09a3e';
      ctx.beginPath();
      ctx.moveTo(35, -56); ctx.lineTo(56, -49); ctx.lineTo(35, -45);
      ctx.quadraticCurveTo(33, -50, 35, -56);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#d84f35';
      ctx.beginPath(); ctx.arc(47, -48.5, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  return { drawWren: drawWren, drawPost: drawPost };
})();
