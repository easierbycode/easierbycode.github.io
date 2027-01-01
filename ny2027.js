/* New Year 2027 homepage: fireworks, Akuma flourish, screenshot slot, storefront. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.querySelector('.ny-hero');
  var store = document.querySelector('.ny-store');
  if (!hero && !store) return;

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

  function runHero() {
    if (!hero) return;
    if (!reduce) {
      hero.classList.add('is-fireball');
      setTimeout(function () {
        hero.classList.remove('is-fireball');
        hero.classList.add('is-demon');
      }, 950);
      setTimeout(function () {
        hero.classList.remove('is-demon');
        hero.classList.add('is-cheer');
      }, 1700);
      burst(hero.querySelector('.ny-canvas'), { shells: 6, duration: 3200 });
    }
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

  loadShot();
  runHero();
  runStore();
})();
