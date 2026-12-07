// The Last Lighthouse Mail — dialogue: a small conversation engine with a
// typewriter line, clickable choices, and Post the gull, who remembers
// everything you have done and brings it up again.
window.LLM = window.LLM || {};

LLM.dlg = (function () {
  const box = function () { return document.getElementById('dialogue'); };
  const nameEl = function () { return document.getElementById('dlg-name'); };
  const textEl = function () { return document.getElementById('dlg-text'); };
  const choiceEl = function () { return document.getElementById('dlg-choices'); };

  let queue = [];        // pending {name, text, choices, onDone}
  let current = null;
  let typing = null;     // interval id while the typewriter runs
  let fullText = '';
  let instant = false;   // screenshot states show the whole line at once

  function isOpen() { return current !== null || queue.length > 0; }

  function stopTyping() { if (typing) { clearInterval(typing); typing = null; } }

  function show(item) {
    current = item;
    box().classList.remove('hidden');
    nameEl().textContent = item.name;
    nameEl().style.background = item.name === 'Post' ? '#4a6b8a' : '#8a6f3c';
    choiceEl().innerHTML = '';
    fullText = item.text;
    if (instant) {
      textEl().textContent = fullText;
      afterType();
      return;
    }
    textEl().textContent = '';
    let i = 0;
    stopTyping();
    typing = setInterval(function () {
      i++;
      textEl().textContent = fullText.slice(0, i);
      if (i >= fullText.length) { stopTyping(); afterType(); }
    }, 14);
  }

  function afterType() {
    if (current && current.choices && current.choices.length) {
      for (const ch of current.choices) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = ch.text;
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          LLM.audio.click();
          const done = current && current.onDone;
          current = null;
          if (done) done();
          ch.fn();
        });
        choiceEl().appendChild(b);
      }
    }
  }

  function next() {
    const done = current && current.onDone;
    current = null;
    if (queue.length) {
      show(queue.shift());
      if (done) done();
    } else {
      box().classList.add('hidden');
      if (done) done();
    }
  }

  // A click on the box: finish typing, else move on (choices wait for a pick).
  function advance() {
    if (!current) return;
    if (typing) { stopTyping(); textEl().textContent = fullText; afterType(); return; }
    if (current.choices && current.choices.length) return;
    next();
  }

  function say(name, text, onDone) {
    const item = { name: name, text: text, onDone: onDone };
    if (isOpen()) queue.push(item); else show(item);
  }

  function ask(name, text, choices) {
    const item = { name: name, text: text, choices: choices };
    if (isOpen()) queue.push(item); else show(item);
  }

  function close() {
    stopTyping(); queue = []; current = null;
    box().classList.add('hidden');
  }

  // ---- Post the gull: his lines are chosen from what he remembers ----
  function talkToPost() {
    const F = LLM.G.flags, inv = LLM.inv;
    LLM.audio.cry();
    const choices = [];
    if (inv.has('cracker') && !F.crackerGiven) {
      choices.push({ text: 'Give Post the fish cracker', fn: function () { giveCracker(); } });
    }
    choices.push({ text: 'Ask about the lamp key', fn: function () { askAboutKey(); } });
    choices.push({ text: 'Ask about the lamp oil', fn: function () { askAboutOil(); } });
    choices.push({ text: 'Just say hello', fn: function () { sayHello(); } });

    if (!F.metPost) {
      F.metPost = true;
      ask('Post', 'Evening, keeper. Lamp\u2019s out, fog\u2019s in, mail boat\u2019s steering by prayer \u2014 and I am, professionally, starving. Well? Don\u2019t just stand there.', choices);
      return;
    }
    if (F.lampLit) {
      say('Post', 'Look at that light. My light, really \u2014 I supervised. There\u2019s a letter on that boat with my name on it, you know.');
      return;
    }
    let opener;
    if (F.bellRung > 0) opener = 'You again. My ears are STILL ringing from that bell of yours. State your business.';
    else if (!F.crackerGiven) opener = 'Still no cracker, I see. My advice comes in two flavours: free, and fed. You are getting the free kind.';
    else if (!F.keyTaken) opener = 'Cracker accepted, keeper. A gull of my word: the tide pool, mind the crab.';
    else if (!F.oilTaken) opener = 'Key in hand! The oil can is on the jetty where I dropped it. You are welcome. Again.';
    else opener = 'Oil, key, keeper \u2014 you have the full set. Up the tower with you. I\u2019ll watch the fog. It watches back, but I\u2019m winning.';
    ask('Post', opener, choices);
  }

  function askAboutKey() {
    const F = LLM.G.flags;
    if (F.keyTaken) { say('Post', 'You HAVE the key. It\u2019s the big brass thing making your pocket sag. Memory of a goldfish, keeper.'); return; }
    if (F.crackerGiven) { say('Post', 'Tide pool, down among the rocks. The brass key sleeps there, guarded by a crab with no sense of humour. Bring something long. A hook, say. From a boat, say.'); return; }
    say('Post', 'The key? Hmm. Keys, pools, crabs\u2026 it all comes back to me after a cracker. Funny, that.');
  }

  function askAboutOil() {
    const F = LLM.G.flags;
    if (F.oilTaken) { say('Post', 'You\u2019re carrying it. Careful up the stairs \u2014 oil and gravity are old friends.'); return; }
    if (F.oilDropped) { say('Post', 'On the jetty, where I dropped it, as arranged. Mind you don\u2019t trip over it in the dark you\u2019ve made for everyone.'); return; }
    if (F.crackerGiven) { say('Post', 'Oil\u2019s coming. Watch the sky, keeper.'); return; }
    say('Post', 'The oil can lives up on the lamp-room balcony, where I sit of a morning. Lovely view. Shame about my empty stomach ruining it.');
  }

  function sayHello() {
    const lines = [
      'Post: \u201cWren.\u201d Wren: \u201cPost.\u201d This is the whole conversation, and honestly, it\u2019s enough.',
      'Post preens a feather back into formation. \u201cA keeper keeps the light. A gull keeps the keeper. Circle of life.\u201d',
      '\u201cIf the fog asks,\u201d says Post, \u201cyou haven\u2019t seen me. I owe it money.\u201d'
    ];
    const F = LLM.G.flags;
    say('Post', lines[(F.bellRung + (F.crackerGiven ? 1 : 0)) % lines.length].replace(/^Post: /, '').replace(/^Post /, ''));
  }

  // The cracker changes everything: Post pays his debt from the sky.
  function giveCracker() {
    const F = LLM.G.flags;
    F.crackerGiven = true;
    LLM.inv.remove('cracker');
    LLM.audio.cry();
    say('Post', 'A cracker! A whole cracker, in the wrapper! Keeper, you are a poet and a scholar.');
    say('Post', 'A debt is a debt. Watch the balcony \u2014 that oil can has been under my feet all evening, and now it\u2019s yours. Mind the drop.', function () {
      LLM.G.postFly = 0; // main loop flies him up; the can lands on the jetty
    });
    say('Post', 'And because you ask so nicely with snacks: the lamp key sleeps in the tide pool, under a crab. Bring the boat hook. You are welcome.');
  }

  return {
    say: say, ask: ask, advance: advance, close: close, isOpen: isOpen,
    talkToPost: talkToPost, giveCracker: giveCracker,
    setInstant: function (v) { instant = v; }
  };
})();
