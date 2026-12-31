// Progressive enhancement only: all content, language links and FAQs work without JavaScript.
(() => {
  const header = document.querySelector('.site-header');
  const update = () => header.classList.toggle('scrolled', window.scrollY > 12);
  window.addEventListener('scroll', update, {passive: true});
  update();
})();

// GA4 supplies the visitor's country and region. The browser handles the download.
document.addEventListener('click', event => {
  if (event.defaultPrevented || typeof window.gtag !== 'function') return;
  const link = event.target.closest('a[download]');
  if (!link || link.origin !== location.origin || !link.pathname.startsWith('/release/ezvideorepair/')) return;

  const filename = link.pathname.split('/').pop();
  const match = /^EZVideoRepair-(\d+(?:\.\d+)+)(?:-[\w.-]+)?\.dmg$/i.exec(filename);
  if (!match) return;

  window.gtag('event', 'ezvideorepair_dmg_download_click', {
    dmg_version: match[1],
    download_time_utc: new Date().toISOString(),
    file_name: filename,
    file_extension: 'dmg'
  });
}, {passive: true});

(() => {
  const language = document.getElementById('product-language');
  if (!language) return;

  language.addEventListener('change', () => window.location.assign(language.value));
  const nav = language.closest('nav');
  nav.querySelector('.language-fallback').hidden = true;
  language.closest('label').hidden = false;
  // A history navigation can restore the selection made on the page we just left.
  window.addEventListener('pageshow', () => {
    language.selectedIndex = language.querySelector('option[selected]').index;
  });
})();

(() => {
  const clips = document.querySelector('.comparison-clips');
  const controls = document.querySelector('.comparison-controls');
  if (!clips || !controls || !('IntersectionObserver' in window)) return;

  const videos = [...clips.querySelectorAll('video')];
  const toggle = controls.querySelector('button');
  const timeline = controls.querySelector('input');
  const bufferStatus = controls.querySelector('.buffer-status bdi');
  const percent = new Intl.NumberFormat(document.documentElement.lang, {style: 'percent'});
  const failed = new Set();
  const available = () => videos.filter(video => !failed.has(video));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let pausedByUser = false;
  let motionPaused = reducedMotion.matches;
  let scrubbing = false;
  let lastPreview = 0;
  let frame;

  function updateBuffer() {
    const group = available();
    const duration = group[0]?.duration;
    if (!Number.isFinite(duration) || duration <= 0) return;

    // Intersect the playable parts of each clip. Seeking can leave gaps.
    let ranges = [[0, duration]];
    for (const video of group) {
      const buffered = video.buffered;
      const shared = [];
      for (let i = 0; i < buffered.length; i++) {
        for (const [start, end] of ranges) {
          const left = Math.max(start, buffered.start(i));
          const right = Math.min(end, buffered.end(i));
          if (right > left) shared.push([left, right]);
        }
      }
      ranges = shared;
    }

    const total = ranges.reduce((sum, [start, end]) => sum + end - start, 0);
    const layers = ranges.map(([start, end]) =>
      `linear-gradient(to right, transparent ${start / duration * 100}%, var(--buffer-color) 0 ${end / duration * 100}%, transparent 0)`);
    timeline.style.setProperty('--buffered', layers.join(',') || 'none');
    bufferStatus.textContent = percent.format(Math.floor(total / duration * 100) / 100);
  }

  function updatePosition() {
    timeline.style.setProperty('--played', `${timeline.valueAsNumber / timeline.max * 100}%`);
  }

  function track() {
    const [lead, ...others] = available();
    if (!lead || lead.paused) return;
    timeline.value = lead.currentTime;
    updatePosition();
    // Independent decoders can drift after buffering or looping.
    for (const video of others) {
      if (!lead.seeking && !video.seeking && Math.abs(video.currentTime - lead.currentTime) > 0.06) {
        video.currentTime = lead.currentTime;
      }
    }
    frame = requestAnimationFrame(track);
  }

  function updatePlayback() {
    const group = available();
    const ready = group.every(video => !video.seeking && video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA);
    // In reduced motion, manual playback lasts only for this visit to the comparison.
    if (!visible || document.hidden) motionPaused = reducedMotion.matches;
    const play = visible && !document.hidden && !pausedByUser && !motionPaused && group.length > 0;
    controls.hidden = !group.length;
    toggle.classList.toggle('playing', play);
    toggle.setAttribute('aria-label', play ? toggle.dataset.pause : toggle.dataset.play);
    cancelAnimationFrame(frame);
    for (const video of group) {
      // Start loading via play() even on mobile browsers that ignore preload.
      // Hold the faster clips until all three have enough data.
      if (!play || scrubbing || (!ready && video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA)) {
        video.pause();
        continue;
      }
      if (!video.paused) continue;
      video.play().catch(error => {
        if (error.name === 'AbortError' || video.error || failed.has(video)) return;
        // If autoplay is blocked, one gesture can start the whole group.
        pausedByUser = true;
        updatePlayback();
      });
    }
    if (play && ready && !scrubbing) frame = requestAnimationFrame(track);
  }

  timeline.disabled = true;
  for (const video of videos) {
    video.controls = false;
    video.muted = true;
    const error = video.parentElement.querySelector('.demo-error');
    const onFailure = () => {
      failed.add(video);
      error.hidden = false;
      updateBuffer();
      updatePlayback();
    };
    video.addEventListener('error', onFailure);
    // A failed AV1 source can still fall back to H.264. Only report the last failure.
    const fallback = video.querySelector('source:last-of-type');
    fallback?.addEventListener('error', onFailure);
    if (video.error) onFailure();
    // A cached script can run before source selection, when NETWORK_NO_SOURCE
    // is transient. Check for missed source errors only after page load.
    if (fallback) window.addEventListener('load', () => {
      if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) onFailure();
    }, {once: true});
    // Preloaded clips may have metadata before this deferred script runs.
    const initTimeline = () => {
      timeline.max = video.duration;
      timeline.disabled = false;
      updateBuffer();
    };
    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) initTimeline();
    else video.addEventListener('loadedmetadata', initTimeline);
    for (const event of ['progress', 'seeked', 'canplaythrough', 'suspend']) {
      video.addEventListener(event, updateBuffer);
    }
    video.addEventListener('canplay', updatePlayback);
    video.addEventListener('seeked', updatePlayback);
    video.addEventListener('waiting', updatePlayback);
  }

  toggle.addEventListener('click', () => {
    pausedByUser = toggle.classList.contains('playing');
    motionPaused = false;
    updatePlayback();
    if (pausedByUser) {
      const [lead, ...others] = available();
      for (const video of others) {
        if (Math.abs(video.currentTime - lead.currentTime) > 0.016) video.currentTime = lead.currentTime;
      }
    }
  });

  function seek(group, time) {
    for (const video of group) {
      if (Math.abs(video.currentTime - time) > 0.001) video.currentTime = time;
    }
  }

  function bufferedAt(video, time) {
    const ranges = video.buffered;
    for (let i = 0; i < ranges.length; i++) {
      if (ranges.start(i) <= time && time < ranges.end(i)) return true;
    }
    return false;
  }

  // Preview only common buffered frames during a drag. Seeking through gaps
  // would repeatedly cancel and restart three independent range requests.
  timeline.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    scrubbing = true;
    lastPreview = 0;
    updatePlayback();
  });
  timeline.addEventListener('input', () => {
    updatePosition();
    const group = available();
    const time = timeline.valueAsNumber;
    const now = performance.now();
    if (scrubbing && (now - lastPreview < 80 ||
        !group.every(video => !video.seeking && bufferedAt(video, time)))) return;
    lastPreview = now;
    seek(group, time);
  });
  function finishDrag() {
    if (!scrubbing) return;
    scrubbing = false;
    seek(available(), timeline.valueAsNumber);
    updatePlayback();
  }
  timeline.addEventListener('change', finishDrag);
  timeline.addEventListener('blur', finishDrag);
  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);

  // The clips can buffer immediately, but only play while the comparison is visible.
  reducedMotion.addEventListener('change', () => {
    motionPaused = reducedMotion.matches;
    updatePlayback();
  });
  document.addEventListener('visibilitychange', updatePlayback);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  });
  observer.observe(clips);
})();

// Keep native anchor navigation and video controls available without scripting.
(() => {
  const demo = document.querySelector('#workspace-video');
  const watch = document.querySelector('a[href="#workspace-demo"]');
  if (watch && demo) {
    watch.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      demo.play().catch(() => { /* Playback can still be started with the native controls. */ });
    });
  }
})();

(() => {
  const toggle = document.querySelector('.menu-toggle');
  if (!toggle) return;
  toggle.hidden = false;
  const close = () => toggle.setAttribute('aria-expanded', 'false');
  document.addEventListener('click', event => {
    if (toggle.contains(event.target)) {
      toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'));
    } else {
      close();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      close();
      toggle.focus();
    }
  });
})();
