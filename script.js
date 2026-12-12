// ---------- Workflow canvas: zoom, pan, fullscreen ----------
(function () {
  const canvas = document.getElementById('canvas');
  const viewport = document.getElementById('canvasViewport');
  const img = document.getElementById('canvasImg');
  if (!canvas || !viewport || !img) return;

  const MIN = 1, MAX = 4, STEP = 0.5;
  let scale = 1, x = 0, y = 0;

  function clamp() {
    // keep the image from being dragged fully out of view
    const maxX = (viewport.clientWidth * (scale - 1)) / 2 + 40;
    const maxY = (viewport.clientHeight * (scale - 1)) / 2 + 40;
    x = Math.max(-maxX, Math.min(maxX, x));
    y = Math.max(-maxY, Math.min(maxY, y));
  }
  function render() {
    clamp();
    img.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
    canvas.classList.toggle('is-zoomed', scale > 1);
  }
  function zoom(delta) {
    scale = Math.max(MIN, Math.min(MAX, scale + delta));
    if (scale === MIN) { x = 0; y = 0; }
    render();
  }
  function reset() { scale = 1; x = 0; y = 0; render(); }

  function toggleFullscreen() {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (canvas.requestFullscreen) canvas.requestFullscreen().catch(() => window.open(img.src, '_blank'));
    else window.open(img.src, '_blank');
  }

  canvas.querySelector('.canvas-tools').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const a = btn.dataset.action;
    if (a === 'in') zoom(STEP);
    else if (a === 'out') zoom(-STEP);
    else if (a === 'reset') reset();
    else if (a === 'fullscreen') toggleFullscreen();
  });

  // drag to pan
  let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
  viewport.addEventListener('pointerdown', (e) => {
    if (scale === 1) return;
    dragging = true; canvas.classList.add('is-dragging');
    sx = e.clientX; sy = e.clientY; ox = x; oy = y;
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    x = ox + (e.clientX - sx); y = oy + (e.clientY - sy);
    render();
  });
  const end = () => { dragging = false; canvas.classList.remove('is-dragging'); };
  viewport.addEventListener('pointerup', end);
  viewport.addEventListener('pointercancel', end);

  // double-click to zoom in, ctrl/cmd + wheel to zoom
  viewport.addEventListener('dblclick', () => zoom(scale >= MAX ? -MAX : STEP));
  viewport.addEventListener('wheel', (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    zoom(e.deltaY < 0 ? STEP / 2 : -STEP / 2);
  }, { passive: false });

  // keyboard: + / - zoom, arrows pan, 0 resets
  viewport.addEventListener('keydown', (e) => {
    const PAN = 40;
    switch (e.key) {
      case '+': case '=': zoom(STEP); break;
      case '-': case '_': zoom(-STEP); break;
      case '0': reset(); break;
      case 'ArrowLeft': x += PAN; render(); break;
      case 'ArrowRight': x -= PAN; render(); break;
      case 'ArrowUp': y += PAN; render(); break;
      case 'ArrowDown': y -= PAN; render(); break;
      default: return;
    }
    e.preventDefault();
  });

  window.addEventListener('resize', render);
})();

// ---------- Share links ----------
(function () {
  const url = encodeURIComponent(location.href);
  const text = encodeURIComponent(document.querySelector('h1')?.textContent.trim() || document.title);
  const li = document.getElementById('shareLinkedIn');
  const xl = document.getElementById('shareX');
  if (li) li.href = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
  if (xl) xl.href = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;

  const copyBtn = document.getElementById('copyLink');
  const status = document.getElementById('copyStatus');
  if (copyBtn) copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      status.textContent = 'Copied';
    } catch {
      status.textContent = 'Copy failed';
    }
    setTimeout(() => { status.textContent = ''; }, 2000);
  });

  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
