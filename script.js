const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const slider = document.querySelector('.scroll-slider');
const backToTop = document.querySelector('.back-to-top');
const sections = [...document.querySelectorAll('main > section[id]')];
const navigation = [...document.querySelectorAll('.menu-links a')];
const collage = document.querySelector('.hero-collage');
const records = [...document.querySelectorAll('.training-record')];
const recordLinks = [...document.querySelectorAll('.training-nav a')];
const trainingLayout = document.querySelector('.training-layout');
const trainingTrack = document.querySelector('.training-records');
let scrollFrame = 0;
let trainingTravel = 0;

function configureTraining() {
  const horizontal = !reducedMotion.matches && records.length > 1;
  trainingLayout.classList.toggle('is-horizontal', horizontal);
  trainingTravel = horizontal ? (records.length - 1) * Math.max(320, window.innerHeight * .7) : 0;
  trainingLayout.style.setProperty('--training-travel', trainingTravel + 'px');
  if (!horizontal) {
    trainingTrack.scrollLeft = 0;
    records.forEach((record) => { record.inert = false; record.classList.remove('is-current'); });
  }
}

function trainingPosition(index) {
  const top = trainingLayout.getBoundingClientRect().top + window.scrollY;
  const stickyTop = parseFloat(getComputedStyle(trainingLayout).getPropertyValue('--training-top')) || 90;
  return top - stickyTop + trainingTravel * index / (records.length - 1);
}

function goToTraining(index) {
  window.scrollTo({ top: trainingPosition(index), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
}

configureTraining();
window.addEventListener('resize', configureTraining);
reducedMotion.addEventListener('change', configureTraining);
recordLinks.forEach((link, index) => {
  link.addEventListener('click', (event) => {
    if (!trainingTravel) return;
    event.preventDefault();
    history.pushState(null, '', link.hash);
    goToTraining(index);
  });
});
window.addEventListener('popstate', () => {
  const index = recordLinks.findIndex((link) => link.hash === location.hash);
  if (trainingTravel && index >= 0) goToTraining(index);
});
window.addEventListener('load', () => {
  const index = recordLinks.findIndex((link) => link.hash === location.hash);
  if (trainingTravel && index >= 0) window.scrollTo({ top: trainingPosition(index), behavior: 'instant' });
});
let trainingTouchX = 0;
let trainingTouchY = 0;
trainingTrack.addEventListener('touchstart', (event) => {
  trainingTouchX = event.changedTouches[0].screenX;
  trainingTouchY = event.changedTouches[0].screenY;
}, { passive: true });
trainingTrack.addEventListener('touchend', (event) => {
  if (!trainingTravel) return;
  const dx = trainingTouchX - event.changedTouches[0].screenX;
  const dy = trainingTouchY - event.changedTouches[0].screenY;
  if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
  const current = records.findIndex((record) => !record.inert);
  goToTraining(Math.max(0, Math.min(records.length - 1, current + (dx > 0 ? 1 : -1))));
}, { passive: true });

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
  if (trainingTravel) {
    const stickyTop = parseFloat(getComputedStyle(trainingLayout).getPropertyValue('--training-top')) || 90;
    const progress = Math.max(0, Math.min(1, (stickyTop - trainingLayout.getBoundingClientRect().top) / trainingTravel));
    trainingTrack.scrollLeft = progress * (trainingTrack.scrollWidth - trainingTrack.clientWidth);
    const index = Math.round(progress * (records.length - 1));
    active = records[index];
    records.forEach((record, position) => {
      record.inert = position !== index;
      record.classList.toggle('is-current', position === index);
    });
  } else {
    records.forEach((record) => {
      if (record.getBoundingClientRect().top < window.innerHeight * 0.35) active = record;
    });
  }
  recordLinks.forEach((link) => {
    if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const districts = { ngala: 'Nkhotakota', cfms: 'Blantyre', tvr: 'Mzimba', thunduwike: 'Mzimba', kazuni: 'Mzimba' };
  document.querySelectorAll('.map-pins circle').forEach((pin) => {
    pin.classList.toggle('is-current', pin.dataset.district === districts[active.id]);
  });
  const currentLink = recordLinks.find((link) => link.hash === '#' + active.id);
  if (currentLink) {
    const nav = currentLink.parentElement;
    if (nav.scrollWidth > nav.clientWidth) {
      const left = currentLink.offsetLeft - nav.offsetLeft - (nav.clientWidth - currentLink.clientWidth) / 2;
      nav.scrollLeft = Math.max(0, left);
    }
  }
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
const galleryImage = dialog.querySelector('.gallery-image');
const image = galleryImage;
const caption = dialog.querySelector('.gallery-caption');
const count = dialog.querySelector('.gallery-count');
const thumbnails = dialog.querySelector('.gallery-thumbnails');
let gallery = [];
let currentImage = 0;
let opener;
let touchStart = 0;

function showImage(index) {
  currentImage = (index + gallery.length) % gallery.length;
  const link = gallery[currentImage];
  const thumbnail = link.querySelector('img');
  galleryImage.src = link.href;
  galleryImage.alt = thumbnail.alt;
  caption.textContent = thumbnail.alt;
  count.textContent = (currentImage + 1) + ' of ' + gallery.length;
  [...thumbnails.children].forEach((button, position) => {
    button.classList.toggle('is-active', position === currentImage);
    button.setAttribute('aria-pressed', String(position === currentImage));
  });
}

function buildThumbnails() {
  thumbnails.replaceChildren();
  gallery.forEach((link, index) => {
    const button = document.createElement('button');
    const thumbnail = document.createElement('img');
    thumbnail.src = link.href;
    thumbnail.alt = '';
    button.type = 'button';
    button.setAttribute('aria-label', link.querySelector('img').alt);
    button.append(thumbnail);
    button.addEventListener('click', () => showImage(index));
    button.addEventListener('focus', () => showImage(index));
    button.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') showImage(index);
    });
    thumbnails.append(button);
  });
}

if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('.training-gallery a, .drone-gallery a').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      gallery = [...link.closest('.training-gallery, .drone-gallery').querySelectorAll('a')];
      buildThumbnails();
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
const bookCovers = [...document.querySelectorAll('.book-cover')];
const bookPreview = document.createElement('div');
bookPreview.className = 'book-preview';
bookPreview.setAttribute('aria-hidden', 'true');
bookPreview.hidden = true;
document.body.append(bookPreview);
let pinnedBook = null;

function previewBook(cover) {
  const bounds = cover.getBoundingClientRect();
  const width = Math.min(bounds.width * 3, 280, window.innerWidth - 24, (window.innerHeight - 72) / 1.5);
  const height = width * 1.5 + 36;
  const left = Math.max(12, Math.min(window.innerWidth - width - 12, bounds.left + bounds.width / 2 - width / 2));
  const top = Math.max(12, Math.min(window.innerHeight - height - 12, bounds.bottom - height));
  const image = cover.querySelector('img').cloneNode();
  image.removeAttribute('loading');
  const title = document.createElement('span');
  title.textContent = cover.getAttribute('aria-label');
  bookPreview.replaceChildren(image, title);
  bookPreview.style.width = width + 'px';
  bookPreview.style.left = left + 'px';
  bookPreview.style.top = top + 'px';
  bookPreview.hidden = false;
}

function closeBookPreview() {
  pinnedBook = null;
  bookPreview.hidden = true;
  bookCovers.forEach((cover) => cover.setAttribute('aria-pressed', 'false'));
}

bookCovers.forEach((cover) => {
  cover.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' && !pinnedBook) previewBook(cover);
  });
  cover.addEventListener('pointerleave', () => { if (!pinnedBook) bookPreview.hidden = true; });
  cover.addEventListener('focus', () => { if (!pinnedBook) previewBook(cover); });
  cover.addEventListener('blur', () => { if (!pinnedBook) bookPreview.hidden = true; });
  cover.addEventListener('click', () => {
    const wasPinned = pinnedBook === cover;
    closeBookPreview();
    if (!wasPinned) {
      pinnedBook = cover;
      cover.setAttribute('aria-pressed', 'true');
      previewBook(cover);
    }
  });
});
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeBookPreview(); });
document.addEventListener('click', (event) => { if (!event.target.closest('.book-cover')) closeBookPreview(); });
window.addEventListener('resize', closeBookPreview);
