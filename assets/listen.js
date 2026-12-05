(function () {
  var head = document.querySelector('.head-listen');
  if (!head) return;
  var audio = head.querySelector('audio');
  var min = head.getAttribute('data-min'), title = head.getAttribute('data-title');
  head.hidden = true;
  var P = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  var S = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  var wrap = document.createElement('div');
  wrap.className = 'fl';
  wrap.innerHTML =
    '<button type="button" class="fl-open"><span class="fl-ico">' + P + '</span><span class="fl-lbl">Listen</span><small class="fl-sub">' + min + ' min</small></button>' +
    '<div class="fl-bar" role="region" aria-label="Audio player">' +
      '<button type="button" class="fl-play" aria-label="Pause">' + S + '</button>' +
      '<div class="fl-mid"><input type="range" min="0" max="100" value="0" step="1" aria-label="Seek"></div>' +
      '<span class="fl-time">0:00</span>' +
      '<button type="button" class="fl-close" aria-label="Stop and close player">×</button>' +
    '</div>';
  document.body.appendChild(wrap);
  requestAnimationFrame(function () { wrap.classList.add('fl-ready'); });
  var open = wrap.querySelector('.fl-open'), bar = wrap.querySelector('.fl-bar'),
      play = wrap.querySelector('.fl-play'), range = wrap.querySelector('input'),
      time = wrap.querySelector('.fl-time'),
      close = wrap.querySelector('.fl-close'), ico = wrap.querySelector('.fl-ico'),
      lbl = wrap.querySelector('.fl-lbl'), sub = wrap.querySelector('.fl-sub');
  bar.setAttribute('aria-label', 'Audio player: ' + title);
  var started = false, timer = null;
  bar.inert = true; bar.setAttribute('aria-hidden', 'true');
  function fmt(t) { t = Math.floor(t || 0); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
  function pill() {
    var on = !audio.paused;
    ico.innerHTML = on ? S : P;
    wrap.classList.toggle('fl-playing', on);
    if (!started) { lbl.textContent = 'Listen'; sub.textContent = min + ' min'; open.setAttribute('aria-label', 'Listen to this chapter, ' + min + ' minutes'); return; }
    lbl.textContent = on ? 'Playing' : 'Paused';
    sub.textContent = fmt(audio.currentTime) + (audio.duration ? ' / ' + fmt(audio.duration) : '');
    open.setAttribute('aria-label', (on ? 'Playing' : 'Paused') + ', open player');
  }
  function state() {
    var on = !audio.paused;
    play.innerHTML = on ? S : P;
    play.setAttribute('aria-label', on ? 'Pause' : 'Play');
    pill();
  }
  function setOpen(on) {
    wrap.classList.toggle('is-open', on);
    bar.inert = !on; open.inert = on;
    bar.setAttribute('aria-hidden', on ? 'false' : 'true');
    open.setAttribute('aria-hidden', on ? 'true' : 'false');
    document.body.classList.toggle('fl-on', on);
  }
  function collapse() {
    clearTimeout(timer);
    setOpen(false); pill();
  }
  function arm() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (bar.matches(':hover') || bar.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) { arm(); return; }
      collapse();
    }, 4000);
  }
  function expand(viaKeyboard) {
    setOpen(true);
    if (viaKeyboard) setTimeout(function () { play.focus(); }, 50);
    arm();
  }
  open.addEventListener('click', function (e) {
    var kb = e.detail === 0;
    if (!started) { started = true; audio.play(); }
    expand(kb);
  });
  ['pointermove', 'pointerdown', 'keydown', 'input', 'focusin'].forEach(function (ev) { bar.addEventListener(ev, arm); });
  close.addEventListener('click', function () {
    audio.pause(); audio.currentTime = 0; started = false; collapse(); open.focus();
  });
  play.addEventListener('click', function () { audio.paused ? audio.play() : audio.pause(); });
  audio.addEventListener('play', state); audio.addEventListener('pause', state);
  audio.addEventListener('ended', function () { started = false; state(); collapse(); });
  audio.addEventListener('loadedmetadata', function () { if (audio.duration) range.max = Math.floor(audio.duration); });
  audio.addEventListener('timeupdate', function () {
    if (!range.matches(':active')) range.value = Math.floor(audio.currentTime);
    time.textContent = fmt(audio.currentTime) + (audio.duration ? ' / ' + fmt(audio.duration) : '');
    if (!wrap.classList.contains('is-open')) pill();
  });
  range.addEventListener('input', function () { audio.currentTime = +range.value; });
})();
