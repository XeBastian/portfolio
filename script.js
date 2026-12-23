const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const slider = document.querySelector('.scroll-slider');
const backToTop = document.querySelector('.back-to-top');
const sections = [...document.querySelectorAll('main > section[id]')];
const navigation = [...document.querySelectorAll('.menu-links a')];
const collage = document.querySelector('.hero-collage');
const records = [...document.querySelectorAll('.training-record')];
const recordLinks = [...document.querySelectorAll('.training-nav a')];
let scrollFrame = 0;

function updateScroll() {
  const pageHeight = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = pageHeight > 0 ? window.scrollY / pageHeight : 0;
  slider.hidden = pageHeight <= 0;
  slider.value = Math.min(100, Math.max(0, fraction * 100));
  backToTop.hidden = window.scrollY < 450;

  if (!reducedMotion.matches) {
    const bounds = collage.getBoundingClientRect();
    if (bounds.bottom > 0 && bounds.top < window.innerHeight) {
      const shift = Math.max(0, Math.min(24, -bounds.top * 0.08));
      collage.style.setProperty('--collage-shift', shift + 'px');
      const progress = Math.max(0, Math.min(1, (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height)));
      collage.style.setProperty('--tile-offset', 24 * (1 - progress) + 'px');
    }
  }

  let currentSection = '';
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top < 130) currentSection = section.id;
  });
  navigation.forEach((link) => {
    if (link.hash === '#' + currentSection) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });

  let active = records[0];
  records.forEach((record) => {
    if (record.getBoundingClientRect().top < window.innerHeight * 0.35) active = record;
  });
  recordLinks.forEach((link) => {
    if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  scrollFrame = 0;
}

function requestScrollUpdate() {
  if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScroll);
}

window.addEventListener('scroll', requestScrollUpdate, { passive: true });
window.addEventListener('resize', requestScrollUpdate);
slider.addEventListener('input', () => {
  const pageHeight = document.documentElement.scrollHeight - window.innerHeight;
  window.scrollTo({ top: pageHeight * Number(slider.value) / 100, behavior: 'instant' });
});
backToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  document.querySelector('.wordmark').focus({ preventScroll: true });
});
requestScrollUpdate();

const dialog = document.querySelector('.gallery-dialog');
const image = dialog.querySelector('.gallery-image');
const caption = dialog.querySelector('.gallery-caption');
const count = dialog.querySelector('.gallery-count');
let gallery = [];
let currentImage = 0;
let opener;
let touchStart = 0;

function showImage(index) {
  currentImage = (index + gallery.length) % gallery.length;
  const link = gallery[currentImage];
  const thumbnail = link.querySelector('img');
  image.src = link.href;
  image.alt = thumbnail.alt;
  caption.textContent = thumbnail.alt;
  count.textContent = (currentImage + 1) + ' of ' + gallery.length;
}

if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('.training-gallery a').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      gallery = [...link.closest('.training-gallery').querySelectorAll('a')];
      showImage(gallery.indexOf(link));
      dialog.showModal();
    });
  });

  dialog.querySelector('.gallery-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.gallery-prev').addEventListener('click', () => showImage(currentImage - 1));
  dialog.querySelector('.gallery-next').addEventListener('click', () => showImage(currentImage + 1));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showImage(currentImage - 1);
    if (event.key === 'ArrowRight') showImage(currentImage + 1);
  });
  image.addEventListener('touchstart', (event) => {
    touchStart = event.changedTouches[0].screenX;
  }, { passive: true });
  image.addEventListener('touchend', (event) => {
    const distance = event.changedTouches[0].screenX - touchStart;
    if (distance > 50) showImage(currentImage - 1);
    if (distance < -50) showImage(currentImage + 1);
  }, { passive: true });
  dialog.addEventListener('close', () => {
    if (opener) opener.focus();
  });
}
