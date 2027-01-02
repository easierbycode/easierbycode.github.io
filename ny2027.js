/* New Year 2027 homepage: fireworks, Akuma flourish, Raging Demon, secrets, storefront. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.querySelector('.ny-hero');
  var store = document.querySelector('.ny-store');
  if (!hero && !store) return;

  var introTimers = [];
  var sgsBusy = false;
  var sgsTimers = [];

  function fitCanvas(canvas) {
    var rect = canvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: rect.width, h: rect.height };
  }

  function burst(canvas, opts) {
    if (!canvas || reduce) return;
    var surface = fitCanvas(canvas);
    var ctx = surface.ctx;
    var w = surface.w;
    var h = surface.h;
    var colors = ['#ff3cac', '#3cf0ff', '#ffd36a', '#ff4d4d', '#c060ff', '#ffffff'];
    var particles = [];
    var shells = opts.shells || 5;
    var start = performance.now();
    var duration = opts.duration || 2800;

    function explode(x, y) {
      var n = opts.count || 28;
      for (var i = 0; i < n; i++) {
        var a = (Math.PI * 2 * i) / n + Math.random() * 0.2;
        var s = 1.2 + Math.random() * 2.8;
        particles.push({
          x: x, y: y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          life: 1,
          color: colors[(Math.random() * colors.length) | 0]
        });
      }
    }

    for (var s = 0; s < shells; s++) {
      (function (i) {
        setTimeout(function () {
          explode(w * (0.18 + Math.random() * 0.64), h * (opts.roof ? 0.12 + Math.random() * 0.18 : 0.18 + Math.random() * 0.35));
        }, i * 280);
      })(s);
    }

    function frame(now) {
      var t = now - start;
      ctx.clearRect(0, 0, w, h);
      for (var i = particles.length - 1; i >= 0; i--) {
        var p = particles[i];
        p.vy += 0.035;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.016;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 2.2, 2.2);
      }
      ctx.globalAlpha = 1;
      if (t < duration || particles.length) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(frame);
  }

  function loadShot() {
    var figure = document.getElementById('ny-daniel-shot');
    if (!figure) return;
    var img = figure.querySelector('img');
    // Drop-in: set data-ny-shot on the figure to the screenshot path, e.g.
    // data-ny-shot="ny2027/daniel-shot.png". Leave it empty until the file exists
    // so the homepage does not request a missing image.
    var src = figure.getAttribute('data-ny-shot');
    if (!src) {
      figure.hidden = true;
      figure.classList.remove('is-ready');
      return;
    }
    img.onload = function () {
      figure.hidden = false;
      figure.classList.add('is-ready');
    };
    img.onerror = function () {
      figure.hidden = true;
      figure.classList.remove('is-ready');
    };
    img.src = src;
  }

  function clearTimers(list) {
    for (var i = 0; i < list.length; i++) clearTimeout(list[i]);
    list.length = 0;
  }

  function later(list, fn, ms) {
    list.push(setTimeout(fn, ms));
  }

  function runHero() {
    if (!hero) return;
    if (!reduce) {
      hero.classList.add('is-fireball');
      later(introTimers, function () {
        hero.classList.remove('is-fireball');
        hero.classList.add('is-demon');
      }, 950);
      later(introTimers, function () {
        hero.classList.remove('is-demon');
        hero.classList.add('is-cheer');
      }, 1700);
      burst(hero.querySelector('.ny-canvas'), { shells: 6, duration: 3200 });
    }
  }

  function resetHeroPose() {
    if (!hero) return;
    hero.classList.remove('is-fireball', 'is-demon', 'is-cheer', 'is-sgs', 'is-sgs-finish', 'is-sgs-ko');
    var fighter = hero.querySelector('.ny-fighter-akuma');
    if (fighter) fighter.style.transform = '';
    var fx = document.getElementById('ny-sgs-fx');
    if (fx) {
      fx.hidden = true;
      fx.classList.remove('is-black', 'is-hit', 'is-ten');
    }
  }

  function playRagingDemon() {
    if (!hero || sgsBusy) return;
    sgsBusy = true;
    clearTimers(introTimers);
    clearTimers(sgsTimers);
    hero.classList.remove('is-fireball', 'is-demon', 'is-cheer');

    var fx = document.getElementById('ny-sgs-fx');
    var fighter = hero.querySelector('.ny-fighter-akuma');
    var daniel = hero.querySelector('.ny-daniel');

    function finishReset() {
      resetHeroPose();
      sgsBusy = false;
    }

    if (reduce) {
      hero.classList.add('is-sgs-finish', 'is-sgs-ko');
      if (fx) {
        fx.hidden = false;
        fx.classList.add('is-ten');
      }
      later(sgsTimers, finishReset, 3200);
      return;
    }

    var dash = 160;
    if (fighter && daniel) {
      var a = fighter.getBoundingClientRect();
      var d = daniel.getBoundingClientRect();
      dash = Math.max(40, Math.round(d.left - a.right + 12));
    }
    hero.classList.add('is-sgs');
    if (fighter) fighter.style.transform = 'translateX(' + dash + 'px)';

    later(sgsTimers, function () {
      hero.classList.remove('is-sgs');
      hero.classList.add('is-sgs-finish');
      if (fx) {
        fx.hidden = false;
        fx.classList.add('is-black');
      }
    }, 620);

    // Three hit flashes, spaced 400ms apart so the sequence stays under 3 flashes/sec.
    [900, 1300, 1700].forEach(function (at) {
      later(sgsTimers, function () {
        if (fx) fx.classList.add('is-hit');
      }, at);
      later(sgsTimers, function () {
        if (fx) fx.classList.remove('is-hit');
      }, at + 90);
    });

    later(sgsTimers, function () {
      if (fx) {
        fx.classList.remove('is-hit');
        fx.classList.add('is-ten');
      }
    }, 2100);

    later(sgsTimers, function () {
      if (fx) fx.classList.remove('is-black', 'is-ten');
      hero.classList.add('is-sgs-ko');
    }, 3000);

    later(sgsTimers, finishReset, 5600);
  }

  // Bottom-left + top-right starts the Raging Demon. The reverse pair is Game Lab.
  document.addEventListener('touchstart', function (e) {
    if (!hero || e.touches.length < 2) return;
    if (document.querySelector('body > iframe')) return;
    var w = window.innerWidth;
    var h = window.innerHeight;
    var size = 0.25;
    var topLeft = false;
    var topRight = false;
    var bottomLeft = false;
    var bottomRight = false;
    for (var i = 0; i < e.touches.length; i++) {
      var touch = e.touches[i];
      if (touch.clientX < w * size && touch.clientY < h * size) topLeft = true;
      if (touch.clientX > w * (1 - size) && touch.clientY < h * size) topRight = true;
      if (touch.clientX < w * size && touch.clientY > h * (1 - size)) bottomLeft = true;
      if (touch.clientX > w * (1 - size) && touch.clientY > h * (1 - size)) bottomRight = true;
    }
    var ragingDemon = bottomLeft && topRight;
    var gameLab = topLeft && bottomRight;
    if (!ragingDemon || gameLab) return;
    e.preventDefault();
    playRagingDemon();
  }, { passive: false });

  function typingTarget(el) {
    if (!el) return false;
    var tag = (el.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
  }

  function bindDemonTriggers() {
    if (!hero) return;
    var akuma = hero.querySelector('.ny-akuma');
    if (akuma) {
      akuma.addEventListener('click', function () { playRagingDemon(); });
    }
    document.addEventListener('keydown', function (e) {
      if (revealOpen || typingTarget(e.target)) return;
      if (e.key === 'r' || e.key === 'R') {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        playRagingDemon();
      }
    });
  }

  function runStore() {
    if (!store) return;
    var front = store.querySelector('.ny-storefront');
    var canvas = store.querySelector('.ny-store-canvas');
    if (front && !reduce) {
      front.addEventListener('pointermove', function (e) {
        var r = front.getBoundingClientRect();
        var x = ((e.clientX - r.left) / r.width - 0.5) * 12;
        var y = ((e.clientY - r.top) / r.height - 0.5) * 8;
        front.style.setProperty('--ny-px', x.toFixed(1) + 'px');
        front.style.setProperty('--ny-py', y.toFixed(1) + 'px');
      });
      front.addEventListener('pointerleave', function () {
        front.style.setProperty('--ny-px', '0px');
        front.style.setProperty('--ny-py', '0px');
      });
    }

    var fired = false;
    function maybeFire() {
      if (fired || reduce || !canvas) return;
      var r = store.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.85 && r.bottom > 80) {
        fired = true;
        burst(canvas, { shells: 5, duration: 3000, roof: true, count: 24 });
      }
    }
    window.addEventListener('scroll', maybeFire, { passive: true });
    maybeFire();

    var coin = document.getElementById('ny-insert-coin');
    var credit = document.getElementById('ny-credit');
    if (coin && credit) {
      coin.addEventListener('click', function () {
        var on = coin.getAttribute('aria-pressed') === 'true';
        coin.setAttribute('aria-pressed', on ? 'false' : 'true');
        credit.textContent = on ? 'CREDIT 00' : 'CREDIT 01';
        if (!on && !reduce && canvas) burst(canvas, { shells: 3, duration: 1800, roof: true, count: 18 });
      });
    }
  }

  /* ---- Secrets panel ---- */
  var secrets = document.getElementById('ny-secrets');
  var secretsOpen = false;

  function setSecrets(open) {
    if (!secrets) return;
    secretsOpen = open;
    secrets.hidden = !open;
    if (open) {
      var closeBtn = document.getElementById('ny-secrets-close');
      if (closeBtn) closeBtn.focus();
    }
  }

  function toggleSecrets() {
    setSecrets(!secretsOpen);
  }

  if (secrets) {
    secrets.addEventListener('click', function (e) {
      if (e.target === secrets) setSecrets(false);
    });
    var closeBtn = document.getElementById('ny-secrets-close');
    if (closeBtn) closeBtn.addEventListener('click', function () { setSecrets(false); });
  }

  var KONAMI = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a'];
  var konamiAt = 0;

  function konamiInput(step) {
    if (secretsOpen && (step === 'b' || step === 'escape')) {
      setSecrets(false);
      konamiAt = 0;
      return;
    }
    if (step === KONAMI[konamiAt]) {
      konamiAt += 1;
      if (konamiAt === KONAMI.length) {
        konamiAt = 0;
        setSecrets(true);
      }
      return;
    }
    konamiAt = step === KONAMI[0] ? 1 : 0;
  }

  /* Daniel ASCII name, verbatim from the GitHub profile display name. */
  var DANIEL_ASCII = '▓▒░ ♔ Daniel ♔ ░▒▓';
  var danielWord = 'daniel';
  var danielAt = 0;
  var revealOpen = false;
  var revealTimers = [];
  var reveal = document.getElementById('ny-daniel-reveal');
  var revealName = document.getElementById('ny-daniel-name');
  var revealToast = document.getElementById('ny-daniel-toast');

  function clearRevealTimers() {
    for (var i = 0; i < revealTimers.length; i++) clearTimeout(revealTimers[i]);
    revealTimers.length = 0;
  }

  function hideReveal() {
    if (!reveal) return;
    clearRevealTimers();
    revealOpen = false;
    reveal.hidden = true;
    if (revealToast) revealToast.hidden = true;
  }

  function showReveal() {
    if (!reveal || !revealName) return;
    clearRevealTimers();
    revealOpen = true;
    reveal.hidden = false;
    if (revealToast) revealToast.hidden = true;
    revealName.textContent = '';
    var chars = Array.from(DANIEL_ASCII);
    var nodes = chars.map(function (ch) {
      var span = document.createElement('span');
      span.textContent = ch;
      if (ch === '▓' || ch === '▒' || ch === '░') span.className = 'ny-shade';
      revealName.appendChild(span);
      return span;
    });
    if (reduce) {
      nodes.forEach(function (node) { node.classList.add('is-on'); });
      return;
    }
    // Shade characters fade in from the outside: ▓, then ▒, then ░.
    var order = [0, chars.length - 1, 1, chars.length - 2, 2, chars.length - 3];
    order.forEach(function (idx, step) {
      revealTimers.push(setTimeout(function () {
        if (nodes[idx]) nodes[idx].classList.add('is-on');
      }, 180 + step * 140));
    });
    revealTimers.push(setTimeout(function () {
      nodes.forEach(function (node) { node.classList.add('is-on'); });
    }, 180 + order.length * 140));
  }

  function copyDanielName() {
    function copied() {
      if (!revealToast) return;
      revealToast.hidden = false;
      revealTimers.push(setTimeout(function () {
        if (revealToast) revealToast.hidden = true;
      }, 1200));
    }
    function fallbackCopy() {
      var area = document.createElement('textarea');
      area.value = DANIEL_ASCII;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(area);
      if (ok) copied();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(DANIEL_ASCII).then(copied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  if (revealName) {
    revealName.addEventListener('click', function (e) {
      e.stopPropagation();
      copyDanielName();
    });
  }
  if (reveal) {
    reveal.addEventListener('click', function (e) {
      if (e.target === revealName || (revealName && revealName.contains(e.target))) return;
      hideReveal();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (revealOpen) {
      if (typingTarget(e.target)) return;
      hideReveal();
      return;
    }
    if (e.code === 'Backquote' || e.key === '`' || e.key === '~') {
      if (typingTarget(e.target)) return;
      e.preventDefault();
      toggleSecrets();
      return;
    }
    if (typingTarget(e.target)) return;
    if (e.key === 'Escape') {
      if (secretsOpen) setSecrets(false);
      return;
    }
    var map = {
      ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
      b: 'b', B: 'b', a: 'a', A: 'a'
    };
    if (map[e.key]) konamiInput(map[e.key]);
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!e.key || e.key.length !== 1) return;
    var letter = e.key.toLowerCase();
    if (letter === danielWord.charAt(danielAt)) {
      danielAt += 1;
      if (danielAt === danielWord.length) {
        danielAt = 0;
        showReveal();
      }
    } else {
      danielAt = letter === danielWord.charAt(0) ? 1 : 0;
    }
  });

  /* Touch Konami: swipes, then tap right half (B), then left half (A). */
  var swipeStart = null;
  var awaitTaps = 0;
  document.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    swipeStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!swipeStart || !e.changedTouches.length) return;
    var t = e.changedTouches[0];
    var dx = t.clientX - swipeStart.x;
    var dy = t.clientY - swipeStart.y;
    var dt = Date.now() - swipeStart.t;
    swipeStart = null;
    if (dt > 800) return;
    var adx = Math.abs(dx);
    var ady = Math.abs(dy);
    if (adx < 36 && ady < 36) {
      if (secretsOpen && e.target && secrets && secrets.contains(e.target) && e.target !== secrets) return;
      if (awaitTaps === 1) {
        konamiInput(t.clientX >= window.innerWidth / 2 ? 'b' : 'a');
        awaitTaps = konamiAt === 9 ? 2 : 0;
      } else if (awaitTaps === 2) {
        konamiInput(t.clientX < window.innerWidth / 2 ? 'a' : 'b');
        awaitTaps = 0;
      }
      return;
    }
    var dir = adx > ady ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    konamiInput(dir);
    awaitTaps = konamiAt === 8 ? 1 : 0;
  }, { passive: true });

  /* ---- Gamepad: poll only after gamepadconnected ---- */
  var padPolling = false;
  var padPrev = [];
  var demonComboWasDown = false;
  var l3WasDown = false;
  var padAWasDown = false;
  var padBWasDown = false;
  var padtest = /(?:\?|&)padtest=1(?:&|$)/.test(location.search);
  var padtestEl = null;

  if (padtest) {
    padtestEl = document.createElement('pre');
    padtestEl.className = 'ny-padtest';
    padtestEl.setAttribute('aria-hidden', 'true');
    padtestEl.textContent = 'padtest: waiting for gamepadconnected';
    document.body.appendChild(padtestEl);
  }

  function btnDown(button) {
    return !!(button && (button.pressed || button.value > 0.5));
  }

  function hatDir(value) {
    if (typeof value !== 'number' || !isFinite(value)) return '';
    var marks = [
      [-1, 'up'], [-0.714, 'upright'], [-0.429, 'right'], [-0.143, 'downright'],
      [0.143, 'down'], [0.429, 'downleft'], [0.714, 'left'], [1, 'upleft'],
      [-0.43, 'right'], [0.14, 'down'], [-0.14, 'downright'], [0.43, 'downleft']
    ];
    var best = '';
    var bestDist = 0.08;
    for (var i = 0; i < marks.length; i++) {
      var dist = Math.abs(value - marks[i][0]);
      if (dist < bestDist) {
        bestDist = dist;
        best = marks[i][1];
      }
    }
    return best;
  }

  function hatIncludes(dir, hat) {
    return hat === dir || hat === dir + 'left' || hat === dir + 'right' || hat.indexOf(dir) === 0;
  }

  function readPad(gp) {
    var standard = gp.mapping === 'standard';
    var buttons = gp.buttons || [];
    var axes = gp.axes || [];
    var select = standard ? btnDown(buttons[8]) : (btnDown(buttons[8]) || btnDown(buttons[6]));
    var l3 = standard ? btnDown(buttons[10]) : (btnDown(buttons[10]) || btnDown(buttons[11]));
    var up = btnDown(buttons[12]);
    var down = btnDown(buttons[13]);
    var left = btnDown(buttons[14]);
    var right = btnDown(buttons[15]);
    var a = btnDown(buttons[0]);
    var b = btnDown(buttons[1]);

    if (!standard) {
      // SNES-style USB pads often report B/A on 0/1 or 1/2, and the D-pad on axes.
      if (btnDown(buttons[0])) b = true;
      if (btnDown(buttons[1])) a = true;
      if (btnDown(buttons[2])) a = true;
      if (axes[1] < -0.5) up = true;
      if (axes[1] > 0.5) down = true;
      if (axes[0] < -0.5) left = true;
      if (axes[0] > 0.5) right = true;
      var hatAxes = [9, 6, 7];
      for (var h = 0; h < hatAxes.length; h++) {
        var hat = hatDir(axes[hatAxes[h]]);
        if (!hat) continue;
        if (hatIncludes('up', hat)) up = true;
        if (hatIncludes('down', hat)) down = true;
        if (hatIncludes('left', hat)) left = true;
        if (hatIncludes('right', hat)) right = true;
      }
    }

    return { select: select, l3: l3, up: up, down: down, left: left, right: right, a: a, b: b, standard: standard };
  }

  function rising(prev, next, key) {
    return next[key] && !(prev && prev[key]);
  }

  function renderPadtest(pads) {
    if (!padtestEl) return;
    if (!pads.length) {
      padtestEl.textContent = 'padtest: waiting for gamepadconnected';
      return;
    }
    var lines = [];
    for (var i = 0; i < pads.length; i++) {
      var gp = pads[i];
      if (!gp) continue;
      var state = readPad(gp);
      lines.push('#' + gp.index + ' ' + (gp.id || 'gamepad'));
      lines.push('mapping: ' + (gp.mapping || "''"));
      var pressed = [];
      for (var b = 0; b < gp.buttons.length; b++) {
        if (btnDown(gp.buttons[b])) pressed.push(b + ':' + gp.buttons[b].value.toFixed(2));
      }
      lines.push('buttons: ' + (pressed.join(' ') || 'none'));
      var axes = [];
      for (var a = 0; a < gp.axes.length; a++) axes.push(a + ':' + Number(gp.axes[a]).toFixed(2));
      lines.push('axes: ' + (axes.join(' ') || 'none'));
      lines.push('select ' + state.select + ' down ' + state.down + ' L3 ' + state.l3 + ' A ' + state.a + ' B ' + state.b);
    }
    padtestEl.textContent = lines.join('\n') || 'padtest: no pad';
  }

  function pollPads() {
    if (!padPolling) return;
    var list = navigator.getGamepads ? navigator.getGamepads() : [];
    var pads = [];
    var demonCombo = false;
    var l3 = false;
    var padA = false;
    var padB = false;
    for (var i = 0; i < list.length; i++) {
      var gp = list[i];
      if (!gp) continue;
      pads.push(gp);
      var state = readPad(gp);
      var prev = padPrev[gp.index];
      if (state.select && state.down) demonCombo = true;
      if (state.l3) l3 = true;
      if (state.a) padA = true;
      if (state.b) padB = true;
      if (revealOpen) {
        padPrev[gp.index] = state;
        continue;
      }
      if (rising(prev, state, 'up')) konamiInput('up');
      if (rising(prev, state, 'down')) konamiInput('down');
      if (rising(prev, state, 'left')) konamiInput('left');
      if (rising(prev, state, 'right')) konamiInput('right');
      if (rising(prev, state, 'b')) konamiInput('b');
      if (rising(prev, state, 'a')) konamiInput('a');
      padPrev[gp.index] = state;
    }
    if (demonCombo && !demonComboWasDown) playRagingDemon();
    demonComboWasDown = demonCombo;
    if (l3 && !l3WasDown) toggleSecrets();
    l3WasDown = l3;
    if (revealOpen && padA && !padAWasDown) copyDanielName();
    if (revealOpen && padB && !padBWasDown) hideReveal();
    padAWasDown = padA;
    padBWasDown = padB;
    renderPadtest(pads);
    requestAnimationFrame(pollPads);
  }

  window.addEventListener('gamepadconnected', function () {
    if (padPolling) return;
    padPolling = true;
    requestAnimationFrame(pollPads);
  });

  loadShot();
  runHero();
  bindDemonTriggers();
  runStore();
})();
