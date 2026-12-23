const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const scenes = document.querySelectorAll(
    '.section-heading, .project, .project-index, .training-heading, .training-record h3, .training-gallery, .about-grid, .background-grid, .contact-grid'
  );
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('is-waiting');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  scenes.forEach((scene) => {
    scene.classList.add('reveal', 'is-waiting');
    observer.observe(scene);
  });

  document.querySelectorAll('.project').forEach((project, index) => {
    project.style.setProperty('--delay', (index % 3) * 80 + 'ms');
  });
}

const progress = document.querySelector('.scroll-progress');
const records = [...document.querySelectorAll('.training-record')];
const recordLinks = [...document.querySelectorAll('.training-nav a')];
let scrollFrame = 0;

function updateScroll() {
  const pageHeight = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = pageHeight > 0 ? window.scrollY / pageHeight : 0;
  progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, fraction)) + ')';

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
requestScrollUpdate();

const button = document.querySelector('.hero .button');
if (window.matchMedia('(pointer: fine)').matches && !reducedMotion.matches) {
  button.addEventListener('pointermove', (event) => {
    const bounds = button.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) * 0.06;
    const y = (event.clientY - bounds.top - bounds.height / 2) * 0.12;
    button.style.setProperty('--move-x', x + 'px');
    button.style.setProperty('--move-y', y + 'px');
  });
  button.addEventListener('pointerleave', () => {
    button.style.removeProperty('--move-x');
    button.style.removeProperty('--move-y');
  });
}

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
  count.textContent = (currentImage + 1) + ' / ' + gallery.length;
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
