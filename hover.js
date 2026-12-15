// Keep only one silent preview alive, independent of the full YouTube player.
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let host, clip;
  function stop() {
    if (!clip) return;
    const old = clip;
    clip = host = null;
    old.pause();
    old.removeAttribute('src');
    old.load();
    old.remove();
  }
  function preview(event) {
    if (event.pointerType !== 'mouse' || event.buttons || motion.matches) return;
    const frame = event.target.closest('[data-preview], .film[data-id]');
    if (!frame || host === frame || document.querySelector('dialog[open]')) return;
    const id = frame.dataset.preview || frame.dataset.id;
    if (!/^[\w-]{11}$/.test(id)) return;
    stop();
    host = frame;
    const video = clip = document.createElement('video');
    video.className = 'hover-film';
    video.muted = video.loop = video.playsInline = true;
    video.setAttribute('aria-hidden','true');
    video.addEventListener('playing', () => video.classList.add('playing'));
    const fail = () => { if (clip === video) stop(); };
    video.addEventListener('error', fail);
    video.src = 'previews/' + id + '.webm';
    frame.append(video);
    video.play().catch(fail);
  }
  document.addEventListener('pointerover', preview);
  document.addEventListener('pointerout', event => {
    if (host && !host.contains(event.relatedTarget)) stop();
  });
  for (const name of ['pointerdown','click','change','visibilitychange'])
    document.addEventListener(name, stop, true);
  for (const name of ['blur','pagehide','hashchange']) window.addEventListener(name, stop);
  motion.addEventListener('change', stop);
})();
