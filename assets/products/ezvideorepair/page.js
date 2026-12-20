// Progressive enhancement only: all content, language links and FAQs work without JavaScript.
(() => {
  const mountain = document.querySelector('.hero img.mountain');
  if (!mountain || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  // Sample the loaded image once. CSS reveals the original underneath.
  function reveal() {
    if (!mountain.naturalWidth) return;
    const preview = document.createElement('canvas');
    preview.className = 'mountain';
    preview.setAttribute('aria-hidden', 'true');
    preview.width = 264;
    preview.height = Math.round(preview.width * mountain.naturalHeight / mountain.naturalWidth);
    const context = preview.getContext('2d');
    if (!context) return;
    context.imageSmoothingQuality = 'high';
    context.drawImage(mountain, 0, 0, preview.width, preview.height);
    preview.addEventListener('animationend', () => preview.remove(), {once: true});
    preview.addEventListener('animationcancel', () => preview.remove(), {once: true});
    mountain.after(preview);
  }

  if (mountain.complete) reveal();
  else mountain.addEventListener('load', reveal, {once: true});
})();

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
  const demo = document.querySelector('.preview-section');
  if (!demo) return;

  const player = demo.querySelector('#restoration-video');
  const choices = demo.querySelector('.demo-versions');

  for (const video of demo.querySelectorAll('video')) {
    const error = video.parentElement.querySelector('.demo-error');
    const showError = () => {
      error.querySelector('a').href = video.currentSrc || video.src;
      error.hidden = false;
    };
    video.addEventListener('error', showError);
    video.addEventListener('loadstart', () => { error.hidden = true; });
    if (video.error) showError();
  }

  if (!player || !choices) return;

  let selected = choices.querySelector('[aria-current]');
  let pending = null;
  player.addEventListener('loadedmetadata', () => {
    if (!pending || player.currentSrc !== selected.href) return;
    const {time, playing} = pending;
    pending = null;
    player.currentTime = Math.min(time, player.duration);
    if (playing) player.play().catch(() => { /* Native controls allow resuming. */ });
  });

  choices.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (link === selected && !player.error) return;

    // Keep the requested position through multiple clicks while a source is loading.
    pending ??= {time: player.currentTime, playing: !player.paused && !player.ended};
    selected.removeAttribute('aria-current');
    selected = link;
    selected.setAttribute('aria-current', 'true');
    player.pause();
    player.removeAttribute('poster');
    player.src = link.href;
    player.load();
  });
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
