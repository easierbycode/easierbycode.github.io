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
// While C2 plays, html[data-c2-beat] flips between "a" and "b" on every beat
// (and html[data-c2-bar] is set on the first beat of each bar), so c2-bg.css
// can pulse the tiles and flash a neon glow in time with the music. The video
// is muted, so the beat comes from the track's tempo (121.6 BPM, measured from
// C2.mp3) and the video's own clock, not from live audio.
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

  // C2's beat grid: seconds per beat, and where the first beat falls in each
  // cut (measured from C2.mp3 for the 16:9 cut, which starts with the song,
  // and from the Short's picture cuts for the vertical one).
  var SEC_PER_BEAT = 60 / 121.6;
  var BEAT_START = { wide: 0.35, tall: 0.26 };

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

  // ---- Beat ----
  var beatFrame = 0;
  var lastBeat = -1;
  function clearBeat() {
    lastBeat = -1;
    root.removeAttribute('data-c2-beat');
    root.removeAttribute('data-c2-bar');
  }
  function beatTick() {
    beatFrame = 0;
    if (video.paused || video.ended || track !== 0 || stillOnly()) { clearBeat(); return; }
    var t = video.currentTime - BEAT_START[shape];
    var n = t < 0 ? -1 : Math.floor(t / SEC_PER_BEAT);
    if (n !== lastBeat) {
      if (n >= 0) {
        root.setAttribute('data-c2-beat', n % 2 ? 'b' : 'a');
        if (n % 4 === 0) root.setAttribute('data-c2-bar', '');
        else root.removeAttribute('data-c2-bar');
      }
      lastBeat = n;
    }
    beatFrame = requestAnimationFrame(beatTick);
  }
  function startBeat() {
    if (!beatFrame && window.requestAnimationFrame) beatFrame = requestAnimationFrame(beatTick);
  }
  video.addEventListener('playing', startBeat);
  video.addEventListener('seeked', function () { lastBeat = -1; });
  video.addEventListener('pause', clearBeat);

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
