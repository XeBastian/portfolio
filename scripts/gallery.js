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
const fieldworkGrid = document.querySelector('.fieldwork-grid');
const fieldworkPhotos = [...document.querySelectorAll('#training .training-gallery a, .drone-gallery a')];
const uniquePhotos = [...new Map(fieldworkPhotos.map((photo) => [photo.href, photo])).values()];
for (let index = uniquePhotos.length - 1; index > 0; index -= 1) {
  const randomIndex = Math.floor(Math.random() * (index + 1));
  [uniquePhotos[index], uniquePhotos[randomIndex]] = [uniquePhotos[randomIndex], uniquePhotos[index]];
}
uniquePhotos.slice(0, 12).forEach((photo) => {
  const link = document.createElement('a');
  const thumbnail = photo.querySelector('img').cloneNode();
  const trainingTitle = photo.closest('.training-record')?.querySelector('h3')?.textContent.trim();
  const droneTitle = photo.querySelector('.drone-caption')?.textContent.trim();
  const title = droneTitle || trainingTitle || thumbnail.alt;
  link.href = photo.href;
  link.setAttribute('aria-label', title);
  thumbnail.loading = 'lazy';
  link.append(thumbnail);
  fieldworkGrid.append(link);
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
  document.querySelectorAll('.training-gallery a, .drone-gallery a, .service-gallery a, .fieldwork-grid a').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      gallery = [...link.closest('.training-gallery, .drone-gallery, .service-gallery, .fieldwork-grid').querySelectorAll('a')];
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
