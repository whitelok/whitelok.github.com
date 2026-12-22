// Progressive enhancement only: all content, language links and FAQs work without JavaScript.
(() => {
  const header = document.querySelector('.site-header');
  const update = () => header.classList.toggle('scrolled', window.scrollY > 12);
  window.addEventListener('scroll', update, {passive: true});
  update();
})();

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
  const available = () => videos.filter(video => !video.error);
  let visible = false;
  let pausedByUser = false;
  let frame;

  function track() {
    const [lead, ...others] = available();
    if (!lead || lead.paused) return;
    timeline.value = lead.currentTime;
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
    const ready = group.every(video => video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA);
    const play = visible && !document.hidden && !pausedByUser && group.length > 0;
    controls.hidden = !group.length;
    toggle.classList.toggle('playing', play);
    toggle.setAttribute('aria-label', play ? toggle.dataset.pause : toggle.dataset.play);
    cancelAnimationFrame(frame);
    for (const video of group) {
      // Start loading via play() even on mobile browsers that ignore preload.
      // Hold the faster clips until all three have enough data.
      if (!play || (!ready && video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA)) {
        video.pause();
        continue;
      }
      if (!video.paused) continue;
      video.play().catch(error => {
        if (error.name === 'AbortError' || video.error) return;
        // If autoplay is blocked, one gesture can start the whole group.
        pausedByUser = true;
        updatePlayback();
      });
    }
    if (play && ready) frame = requestAnimationFrame(track);
  }

  timeline.disabled = true;
  for (const video of videos) {
    video.controls = false;
    video.muted = true;
    const error = video.parentElement.querySelector('.demo-error');
    error.hidden = !video.error;
    video.addEventListener('error', () => {
      error.hidden = false;
      updatePlayback();
    });
    video.addEventListener('loadedmetadata', () => {
      timeline.max = video.duration;
      timeline.disabled = false;
    });
    video.addEventListener('canplay', updatePlayback);
    video.addEventListener('waiting', updatePlayback);
  }

  toggle.addEventListener('click', () => {
    pausedByUser = toggle.classList.contains('playing');
    updatePlayback();
    if (pausedByUser) {
      const [lead, ...others] = available();
      for (const video of others) video.currentTime = lead.currentTime;
    }
  });
  timeline.addEventListener('input', () => {
    for (const video of available()) video.currentTime = timeline.valueAsNumber;
  });

  // Keep the walkthrough independent and load the comparison only when it comes into view.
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
