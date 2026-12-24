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
const trainingStepButtons = [...document.querySelectorAll('[data-training-step]')];
const trainingHeading = document.querySelector('.training-heading');
const trainingTitle = trainingHeading.querySelector(':scope > div');
let scrollFrame = 0;
let trainingTravel = 0;

function updateTrainingControls() {
  const maximum = trainingTrack.scrollWidth - trainingTrack.clientWidth;
  trainingStepButtons.forEach((button) => {
    const direction = Number(button.dataset.trainingStep);
    button.disabled = direction < 0 ? trainingTrack.scrollLeft <= 1 : trainingTrack.scrollLeft >= maximum - 1;
  });
}

function configureTraining() {
  const horizontal = !reducedMotion.matches && records.length > 1 && window.innerWidth >= 700;
  trainingLayout.classList.toggle('is-horizontal', horizontal);
  trainingLayout.closest('.training-section').classList.toggle('is-pinned-training', horizontal);
  trainingTravel = horizontal ? (records.length - 1) * Math.max(320, window.innerHeight * .7) : 0;
  trainingLayout.style.setProperty('--training-travel', trainingTravel + 'px');
  if (!horizontal) {
    trainingTrack.scrollLeft = 0;
    records.forEach((record) => { record.inert = false; record.classList.remove('is-current'); });
  }
  updateTrainingControls();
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
trainingStepButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const gap = parseFloat(getComputedStyle(trainingTrack).columnGap) || 0;
    const step = records[0].getBoundingClientRect().width + gap;
    const direction = Number(button.dataset.trainingStep);
    trainingTrack.scrollBy({ left: direction * step, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });
});
trainingTrack.addEventListener('scroll', updateTrainingControls, { passive: true });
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
    trainingHeading.style.setProperty('--training-progress', progress);
    trainingHeading.style.setProperty('--training-title-shift-now', (progress * Math.max(0, trainingHeading.clientWidth - trainingTitle.clientWidth)) + 'px');
    trainingTrack.scrollLeft = progress * (trainingTrack.scrollWidth - trainingTrack.clientWidth);
    const index = Math.round(progress * (records.length - 1));
    active = records[index];
    records.forEach((record, position) => {
      record.inert = position !== index;
      record.classList.toggle('is-current', position === index);
    });
  } else {
    trainingHeading.style.setProperty('--training-progress', 0);
    trainingHeading.style.setProperty('--training-title-shift-now', '0px');
    records.forEach((record) => {
      if (record.getBoundingClientRect().top < window.innerHeight * 0.35) active = record;
    });
  }
  recordLinks.forEach((link) => {
    if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  const districts = {
    ngala: 'Nkhotakota', cfms: 'Blantyre', tvr: 'Mzimba', thunduwike: 'Mzimba', kazuni: 'Mzimba',
    nyungwe: 'Chiradzulu', 'sunrise-blantyre': 'Blantyre', 'zomba-jali': 'Zomba',
    'green-corner-sunrise': 'Blantyre', 'green-corner-hope': 'Blantyre'
  };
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

