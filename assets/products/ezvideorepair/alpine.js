(() => {
  const mountain = document.querySelector('img.mountain');
  if (!mountain || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  // Reuse the full-resolution image so focus can change without shifting the frame.
  function reveal() {
    if (!mountain.naturalWidth) return;
    const sharp = mountain.cloneNode(false);
    sharp.classList.add('sharp');
    sharp.setAttribute('aria-hidden', 'true');
    mountain.after(sharp);
  }

  if (mountain.complete) reveal();
  else mountain.addEventListener('load', reveal, {once: true});
})();
