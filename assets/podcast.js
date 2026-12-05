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
  var rates = [1, 1.25, 1.5, 0.75], i = 0;
  speed.addEventListener('click', function () {
    i = (i + 1) % rates.length; audio.playbackRate = rates[i];
    speed.textContent = String(rates[i]).replace('.', '.') + '×';
  });
})();
