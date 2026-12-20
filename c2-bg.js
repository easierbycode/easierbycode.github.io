// C2 music video as the home page's background.
//
// It plays (muted, looping) while no game is open. A game is open while an
// <iframe> sits in <body> (script.js adds one for a data-iframe tile, the
// gamepad, the dragon, long-presses and the secret touch, and Go Back
// removes it), so the video fades out and pauses then, and comes back after.
// With prefers-reduced-motion or Save-Data on, only the still frame shows.
// Phones held upright get the vertical Short's cut; wider screens the 16:9 one.
// When C2 ends, the Midas demo (the 2002 word cloud) plays, then C2 again,
// round and round.
(function () {
  var wrap = document.getElementById('c2-bg');
  if (!wrap) return;
  var video = wrap.querySelector('video');
  var root = document.documentElement;

  var PLAYLIST = [
    { // C2
      wide: { video: '/mv/c2-bg.mp4', poster: '/mv/c2-bg.jpg' },
      tall: { video: '/mv/c2-bg-portrait.mp4', poster: '/mv/c2-bg-portrait.jpg' }
    },
    { // Midas (2002 top-10 word cloud)
      wide: { video: '/mv/midas-bg.mp4', poster: '/mv/midas-bg.jpg' },
      tall: { video: '/mv/midas-bg-portrait.mp4', poster: '/mv/midas-bg-portrait.jpg' }
    }
  ];
  var track = 0;

  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var tallQuery = window.matchMedia ? window.matchMedia('(orientation: portrait) and (max-aspect-ratio: 4/5)') : null;
  var saveData = !!(navigator.connection && navigator.connection.saveData);

  function stillOnly() {
    return saveData || (reduce && reduce.matches);
  }

  function gameOpen() {
    return !!document.querySelector('body > iframe');
  }

  var shape = null;
  function pickShape() {
    var next = tallQuery && tallQuery.matches ? 'tall' : 'wide';
    if (next === shape) return;
    shape = next;
    load();
  }

  function load() {
    // Only C2's still frame shows when motion is off.
    var s = PLAYLIST[stillOnly() ? 0 : track][shape];
    wrap.style.backgroundImage = 'url("' + s.poster + '")';
    video.poster = s.poster;
    if (stillOnly()) {
      video.removeAttribute('src');
      video.style.display = 'none';
      return;
    }
    video.style.display = '';
    video.src = s.video;
    video.load();
    update();
  }

  function play() {
    if (stillOnly()) return;
    var p = video.play();
    if (p && p.catch) p.catch(function () { /* autoplay refused: the still frame stays */ });
  }

  function show(on) {
    root.classList.toggle('c2-bg-on', on);
    if (on) play(); else video.pause();
  }

  function update() {
    show(!gameOpen());
  }

  video.muted = true;
  video.loop = false;
  video.removeAttribute('loop');
  video.playsInline = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');

  // C2 ends: play Midas; Midas ends: back to C2.
  video.addEventListener('ended', function () {
    track = (track + 1) % PLAYLIST.length;
    load();
  });

  pickShape();
  update();

  // Fade out as soon as a game is picked (the iframe comes 1.5 s later),
  // and back in as soon as Go Back is pressed (the iframe goes 1.3 s later).
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null;
    if (!t) return;
    if (t.closest('.lab, .navbar-brand[data-iframe]')) {
      show(false);
      setTimeout(update, 2500); // a link inside a tile opens no game
    } else if (t.closest('.trig')) show(true);
  }, true);

  new MutationObserver(update).observe(document.body, { childList: true });

  function onChange(mq, fn) {
    if (!mq) return;
    if (mq.addEventListener) mq.addEventListener('change', fn);
    else if (mq.addListener) mq.addListener(fn);
  }
  onChange(tallQuery, pickShape);
  onChange(reduce, function () { shape = null; pickShape(); });

  // Some phones pause muted video when the tab is hidden; start it again.
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && root.classList.contains('c2-bg-on')) play();
  });
})();
