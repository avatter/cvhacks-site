(function () {
  var box = document.querySelector('.pod-player');
  if (!box) return;
  var audio = box.querySelector('audio'), ui = box.querySelector('.pod-ui');
  var play = ui.querySelector('.pod-play'), range = ui.querySelector('input'),
      cur = ui.querySelector('.pod-cur'), speed = ui.querySelector('.pod-speed');
  audio.removeAttribute('controls'); audio.hidden = true; ui.hidden = false;
  function fmt(t) { t = Math.floor(t || 0); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
  function state() {
    var on = !audio.paused;
    box.classList.toggle('playing', on);
    play.setAttribute('aria-label', on ? 'Pause' : 'Play');
  }
  play.addEventListener('click', function () { audio.paused ? audio.play() : audio.pause(); });
  audio.addEventListener('play', state); audio.addEventListener('pause', state); audio.addEventListener('ended', state);
  audio.addEventListener('loadedmetadata', function () { if (audio.duration) range.max = Math.floor(audio.duration); });
  audio.addEventListener('timeupdate', function () {
    if (!range.matches(':active')) range.value = Math.floor(audio.currentTime);
    cur.textContent = fmt(audio.currentTime);
  });
  range.addEventListener('input', function () { audio.currentTime = +range.value; cur.textContent = fmt(+range.value); });
  var now = document.querySelector('.pod-now'), dur = ui.querySelector('.pod-dur');
  var eps = Array.prototype.slice.call(document.querySelectorAll('.ep-play'));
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
      if (now) {
        now.querySelector('.pod-n').textContent = b.getAttribute('data-n');
        now.querySelector('.pod-title').textContent = b.getAttribute('data-title');
        var lab = now.querySelector('.pod-label'), ep = now.querySelector('.pod-ep');
        if (lab) lab.hidden = true; if (ep) ep.hidden = false;
      }
      range.max = b.getAttribute('data-dur'); range.value = 0; cur.textContent = '0:00';
      if (dur) dur.textContent = fmt(+b.getAttribute('data-dur'));
      audio.playbackRate = rates[i];
      audio.play();
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
  ['play', 'pause', 'ended', 'loadstart'].forEach(function (ev) { audio.addEventListener(ev, mark); });
  audio.addEventListener('ended', function () {
    var k = eps.findIndex(function (b) { return b.getAttribute('data-src') === audio.getAttribute('src'); });
    if (k > -1 && eps[k + 1]) eps[k + 1].click();
  });
  var rates = [1, 1.25, 1.5, 0.75], i = 0;
  speed.addEventListener('click', function () {
    i = (i + 1) % rates.length; audio.playbackRate = rates[i];
    speed.textContent = String(rates[i]).replace('.', '.') + '×';
  });
})();
