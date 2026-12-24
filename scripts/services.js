const services = [...document.querySelectorAll('.service-item')];
const previews = [...document.querySelectorAll('[data-preview]')];
const serviceSection = document.querySelector('#services');
let serviceFocused = false;
let serviceHovered = false;

function selectService(index) {
  services.forEach((item, position) => {
    item.classList.toggle('is-active', position === index);
    item.setAttribute('aria-pressed', String(position === index));
  });
  previews.forEach((image, position) => image.classList.toggle('is-active', position === index));
}

function updateServiceOnScroll() {
  if (serviceFocused || serviceHovered) return;
  const bounds = serviceSection.getBoundingClientRect();
  if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
  const middle = window.innerHeight * .5;
  let closest = 0;
  let distance = Infinity;
  services.forEach((item, index) => {
    const rect = item.getBoundingClientRect();
    const current = Math.abs(rect.top + rect.height / 2 - middle);
    if (current < distance) {
      distance = current;
      closest = index;
    }
  });
  selectService(closest);
}

services.forEach((item, index) => {
  item.addEventListener('click', () => {
    selectService(index);
    const gallery = item.dataset.openGallery;
    if (gallery) document.querySelector(`.service-gallery[data-gallery="${gallery}"] a`)?.click();
  });
  item.addEventListener('focus', () => { serviceFocused = true; selectService(index); });
  item.addEventListener('blur', () => { serviceFocused = false; });
  if (window.matchMedia('(pointer: fine)').matches) {
    item.addEventListener('pointerenter', () => { serviceHovered = true; selectService(index); });
    item.addEventListener('pointerleave', () => { serviceHovered = false; });
  }
});

let serviceFrame = 0;
window.addEventListener('scroll', () => {
  if (!serviceFrame) {
    serviceFrame = window.requestAnimationFrame(() => {
      updateServiceOnScroll();
      serviceFrame = 0;
    });
  }
}, { passive: true });

