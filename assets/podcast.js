(function () {
  var players = [];
  function fmt(t) { t = Math.floor(t || 0); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
  function setup(box) {
    var audio = box.querySelector('audio'), ui = box.querySelector('.pod-ui');
    var play = ui.querySelector('.pod-play'), range = ui.querySelector('input'),
        cur = ui.querySelector('.pod-cur'), dur = ui.querySelector('.pod-dur'), speed = ui.querySelector('.pod-speed');
    audio.removeAttribute('controls'); audio.hidden = true; ui.hidden = false;
    var rates = [1, 1.25, 1.5, 0.75], i = 0;
    function state() {
      var on = !audio.paused;
      box.classList.toggle('playing', on);
      play.setAttribute('aria-label', on ? 'Pause' : 'Play');
    }
    play.addEventListener('click', function () { audio.paused ? audio.play() : audio.pause(); });
    ['play', 'pause', 'ended'].forEach(function (ev) { audio.addEventListener(ev, state); });
    audio.addEventListener('play', function () {
      players.forEach(function (p) { if (p.audio !== audio && !p.audio.paused) p.audio.pause(); });
    });
    audio.addEventListener('loadedmetadata', function () {
      if (audio.duration) { range.max = Math.floor(audio.duration); dur.textContent = fmt(audio.duration); }
      audio.playbackRate = rates[i];
    });
    audio.addEventListener('timeupdate', function () {
      if (!range.matches(':active')) range.value = Math.floor(audio.currentTime);
      cur.textContent = fmt(audio.currentTime);
    });
    range.addEventListener('input', function () { audio.currentTime = +range.value; cur.textContent = fmt(+range.value); });
    speed.addEventListener('click', function () {
      i = (i + 1) % rates.length; audio.playbackRate = rates[i];
      speed.textContent = rates[i] + '×';
    });
    var p = { box: box, audio: audio, range: range, cur: cur, dur: dur };
    players.push(p);
    return p;
  }
  var hero = document.querySelector('.pod-hero .pod-player');
  if (hero) setup(hero);

  var dockBox = document.querySelector('.ep-dock');
  var eps = Array.prototype.slice.call(document.querySelectorAll('.ep-play'));
  if (!dockBox || !eps.length) return;
  var dock = setup(dockBox), audio = dock.audio;
  function mark() {
    eps.forEach(function (b) {
      var on = b.getAttribute('data-src') === audio.getAttribute('src');
      b.closest('.ep').classList.toggle('is-current', on);
      b.closest('.ep').classList.toggle('is-playing', on && !audio.paused);
    });
  }
  eps.forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.getAttribute('data-src') === audio.getAttribute('src')) { audio.paused ? audio.play() : audio.pause(); return; }
      audio.setAttribute('src', b.getAttribute('data-src'));
      dockBox.querySelector('.pod-n').textContent = b.getAttribute('data-n');
      dockBox.querySelector('.pod-title').textContent = b.getAttribute('data-title');
      dock.range.max = b.getAttribute('data-dur'); dock.range.value = 0;
      dock.cur.textContent = '0:00'; dock.dur.textContent = fmt(+b.getAttribute('data-dur'));
      dockBox.hidden = false; document.body.classList.add('has-dock');
      audio.play();
    });
  });
  ['play', 'pause', 'ended', 'loadstart'].forEach(function (ev) { audio.addEventListener(ev, mark); });
  audio.addEventListener('ended', function () {
    var k = eps.findIndex(function (b) { return b.getAttribute('data-src') === audio.getAttribute('src'); });
    if (k > -1 && eps[k + 1]) eps[k + 1].click();
  });
  dockBox.querySelector('.dock-close').addEventListener('click', function () {
    audio.pause(); audio.removeAttribute('src'); audio.load();
    dockBox.hidden = true; document.body.classList.remove('has-dock'); mark();
  });
})();
