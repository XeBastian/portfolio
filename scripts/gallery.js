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
const galleryMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

const fieldworkTrack = document.querySelector('.fieldwork-track');
const fieldworkPhotos = [...document.querySelectorAll('#training .training-gallery a, .drone-gallery a')];
fieldworkPhotos.forEach((photo) => {
  const slide = document.createElement('a');
  const thumbnail = photo.querySelector('img').cloneNode();
  slide.href = photo.href;
  slide.className = 'fieldwork-slide';
  slide.append(thumbnail);
  fieldworkTrack.append(slide);
});

document.querySelectorAll('[data-carousel-step]').forEach((button) => {
  button.addEventListener('click', () => {
    const direction = Number(button.dataset.carouselStep);
    fieldworkTrack.scrollBy({ left: direction * fieldworkTrack.clientWidth * 0.8, behavior: galleryMotionPreference.matches ? 'instant' : 'smooth' });
  });
});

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
  document.querySelectorAll('.training-gallery a, .drone-gallery a, .service-gallery a, .fieldwork-track a').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      gallery = [...link.closest('.training-gallery, .drone-gallery, .service-gallery, .fieldwork-track').querySelectorAll('a')];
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
