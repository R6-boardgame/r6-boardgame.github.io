(() => {
  const url = new URL(location.href);
  const stage = document.getElementById('r6PortraitStage');
  const phone = navigator.userAgentData?.mobile || /iPhone|iPod|Android.*Mobile|Windows Phone/i.test(navigator.userAgent)
    || (matchMedia('(pointer:coarse)').matches && navigator.maxTouchPoints > 0 && Math.min(screen.width, screen.height) <= 540);
  const gameURL = new URL('./index.html' + url.search + url.hash, url);
  if (!stage) {
    if (window.top !== window || !phone || !/^https?:$/.test(url.protocol)) return;
    // The existing Google redirect fallback has to finish in the top window.
    try {
      if (['start', 'return'].includes(url.searchParams.get('r6Auth256')) && sessionStorage.getItem('r6.auth256')) return;
    } catch (_) {}
    location.replace(new URL('./portrait.html' + url.search + url.hash, url));
    return;
  }
  if (!phone) {
    location.replace(gameURL);
    return;
  }
  const frame = document.createElement('iframe');
  frame.id = 'r6PortraitFrame';
  frame.title = document.title;
  frame.allowFullscreen = true;
  frame.src = gameURL.href;
  const orientation = screen.orientation;
  // v336: the game keeps the exact size it had upright, so turning the phone only re-angles and scales the frame:
  // nothing inside reflows, and the 3D board is never resized (a resize blanks its canvas for a frame, which read as a flash).
  const KEY = 'r6.portraitSize336';
  const shortSide = Math.min(screen.width, screen.height), longSide = Math.max(screen.width, screen.height);
  let upright = null;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && saved.s === shortSide && saved.l === longSide && saved.w > 0 && saved.h > 0) upright = saved;
  } catch (_) {}
  const remember = (w, h) => {
    // Ignore odd in-between sizes (a half-finished turn, a split screen) so the saved upright size stays sensible.
    if (w > h || w < shortSide * 0.8 || h < longSide * 0.55) return;
    if (upright && upright.w === w && upright.h === h) return;
    upright = { w, h, s: shortSide, l: longSide };
    try { localStorage.setItem(KEY, JSON.stringify(upright)); } catch (_) {}
  };
  const setLandscape = (visibleWidth, visibleHeight, angle) => {
    const gw = upright ? upright.w : visibleWidth, gh = upright ? upright.h : visibleHeight;
    const scale = Math.min(1, visibleWidth / gw, visibleHeight / gh, upright ? 1 : visibleWidth / 320);
    const st = frame.style;
    st.setProperty('--lw', Math.floor(upright ? gw : gw / scale) + 'px');
    st.setProperty('--lh', Math.floor(upright ? gh : gh / scale) + 'px');
    st.setProperty('--la', angle + 'deg');
    st.setProperty('--ls', String(scale));
  };
  const sync = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const legacy = typeof window.orientation === 'number' ? window.orientation : null;
    const landscape = w > h && (orientation?.type ? orientation.type.startsWith('landscape') : legacy === null || Math.abs(legacy) === 90);
    const deviceAngle = orientation?.angle ?? legacy;
    const angle = landscape ? (deviceAngle === 270 || deviceAngle === -90 ? 90 : -90) : 0;
    // v277: sizes live in CSS variables; portrait.html picks the set by media query, so a turn never paints unrotated first.
    if (landscape) {
      setLandscape(h, w, angle);
    } else {
      frame.style.setProperty('--pw', w + 'px');
      frame.style.setProperty('--ph', h + 'px');
      remember(w, h);
      // Pre-fill the sideways set from the whole screen, so the first sideways frame is already close before sync corrects it.
      setLandscape(shortSide, longSide, -90);
    }
    stage.dataset.turn = String(angle);
  };
  sync();
  stage.appendChild(frame);
  // Preserve the game document, network state and controls across both rotations.
  if (typeof ResizeObserver === 'function') new ResizeObserver(sync).observe(stage);
  addEventListener('resize', sync);
  addEventListener('orientationchange', sync);
  orientation?.addEventListener('change', sync);
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
    try { orientation?.lock?.('portrait-primary')?.catch(() => {}); } catch (_) {}
  }
})();
