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
const fieldworkCarousel = document.querySelector('.fieldwork-carousel');
const fieldworkSlides = [];
for (let index = fieldworkPhotos.length - 1; index > 0; index -= 1) {
  const randomIndex = Math.floor(Math.random() * (index + 1));
  [fieldworkPhotos[index], fieldworkPhotos[randomIndex]] = [fieldworkPhotos[randomIndex], fieldworkPhotos[index]];
}
let fieldworkIndex = fieldworkPhotos.length;
let fieldworkScrollTimer;
let fieldworkScrollFrame = 0;
let fieldworkProgrammaticScroll = false;

function getFieldworkTitle(photo) {
  const trainingTitle = photo.closest('.training-record')?.querySelector('h3')?.textContent.trim();
  const droneTitle = photo.querySelector('.drone-caption')?.textContent.trim();
  return trainingTitle || droneTitle || photo.querySelector('img').alt;
}

for (let copy = 0; copy < 3; copy += 1) {
  fieldworkPhotos.forEach((photo, photoIndex) => {
    const slide = document.createElement('button');
    const thumbnail = photo.querySelector('img').cloneNode();
    const title = document.createElement('span');
    title.className = 'fieldwork-slide-title';
    title.textContent = getFieldworkTitle(photo);
    slide.type = 'button';
    slide.className = 'fieldwork-slide';
    slide.dataset.photoIndex = photoIndex;
    slide.dataset.copy = copy;
    slide.setAttribute('aria-label', getFieldworkTitle(photo));
    slide.setAttribute('aria-hidden', String(copy !== 1));
    slide.tabIndex = copy === 1 ? 0 : -1;
    slide.append(thumbnail, title);
    fieldworkTrack.append(slide);
    fieldworkSlides.push(slide);
  });
}

function markFieldworkSlide(index) {
  fieldworkIndex = Math.max(0, Math.min(fieldworkSlides.length - 1, index));
  const slide = fieldworkSlides[fieldworkIndex];
  const photo = fieldworkPhotos[Number(slide.dataset.photoIndex)];
  fieldworkSlides.forEach((item, position) => {
    const selected = position === fieldworkIndex;
    item.classList.toggle('is-current', selected);
    item.setAttribute('aria-current', String(selected));
    item.setAttribute('aria-hidden', String(!selected));
    item.tabIndex = selected ? 0 : -1;
  });
  fieldworkCarousel.style.setProperty('--fieldwork-bg', `url("${photo.href}")`);
}

function setFieldworkSlide(index, behavior) {
  markFieldworkSlide(index);
  const slide = fieldworkSlides[fieldworkIndex];
  fieldworkProgrammaticScroll = behavior === 'smooth';
  clearTimeout(fieldworkScrollTimer);
  const slideLeft = slide.getBoundingClientRect().left - fieldworkTrack.getBoundingClientRect().left + fieldworkTrack.scrollLeft;
  const left = slideLeft - (fieldworkTrack.clientWidth - slide.offsetWidth) / 2;
  fieldworkTrack.scrollTo({ left, behavior });
  if (fieldworkProgrammaticScroll) {
    fieldworkScrollTimer = setTimeout(() => {
      fieldworkProgrammaticScroll = false;
      settleFieldworkLoop();
    }, 700);
  }
}

function settleFieldworkLoop() {
  const slide = fieldworkSlides[fieldworkIndex];
  const copy = Number(slide.dataset.copy);
  if (copy === 1) return;
  const middleIndex = fieldworkPhotos.length + Number(slide.dataset.photoIndex);
  setFieldworkSlide(middleIndex, 'instant');
}

document.querySelectorAll('[data-carousel-step]').forEach((button) => {
  button.addEventListener('click', () => {
    const direction = Number(button.dataset.carouselStep);
    const next = fieldworkIndex + direction;
    const wrapped = next < 0 || next >= fieldworkSlides.length;
    setFieldworkSlide(wrapped ? fieldworkPhotos.length + (Number(fieldworkSlides[fieldworkIndex].dataset.photoIndex) + direction + fieldworkPhotos.length) % fieldworkPhotos.length : next, galleryMotionPreference.matches ? 'instant' : 'smooth');
  });
});

fieldworkSlides.forEach((slide, index) => {
  slide.addEventListener('click', () => setFieldworkSlide(index, galleryMotionPreference.matches ? 'instant' : 'smooth'));
});

function updateFieldworkSelectionFromScroll() {
  fieldworkScrollFrame = 0;
  if (fieldworkProgrammaticScroll) return;
  const center = fieldworkTrack.getBoundingClientRect().left + fieldworkTrack.clientWidth / 2;
  let closestIndex = 0;
  let closestDistance = Infinity;
  fieldworkSlides.forEach((slide, index) => {
    const slideCenter = slide.getBoundingClientRect().left + slide.offsetWidth / 2;
    const distance = Math.abs(center - slideCenter);
    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });
  if (closestIndex !== fieldworkIndex) markFieldworkSlide(closestIndex);
  clearTimeout(fieldworkScrollTimer);
  fieldworkScrollTimer = setTimeout(settleFieldworkLoop, 140);
}

fieldworkTrack.addEventListener('scroll', () => {
  if (!fieldworkScrollFrame) fieldworkScrollFrame = window.requestAnimationFrame(updateFieldworkSelectionFromScroll);
}, { passive: true });
setFieldworkSlide(fieldworkIndex, 'instant');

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
  document.querySelectorAll('.training-gallery a, .drone-gallery a, .service-gallery a').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      gallery = [...link.closest('.training-gallery, .drone-gallery, .service-gallery').querySelectorAll('a')];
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
