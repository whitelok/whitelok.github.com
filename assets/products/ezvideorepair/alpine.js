(() => {
  const mountain = document.querySelector('img.mountain');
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
