const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const menu = document.querySelector('.site-menu');
const menuToggle = document.querySelector('.menu-toggle');
let menuClosing = false;

function closeMenu(destination) {
  if (menuClosing) return;
  menuClosing = true;
  menu.classList.add('is-closing');
  const finish = () => {
    menu.close();
    menu.classList.remove('is-closing');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuClosing = false;
    if (destination) {
      const target = document.querySelector(destination);
      if (target) {
        location.hash = destination;
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    } else {
      menuToggle.focus();
    }
  };
  if (motionPreference.matches) finish();
  else window.setTimeout(finish, 220);
}

if (typeof menu.showModal === 'function') {
  menuToggle.addEventListener('click', () => {
    menu.showModal();
    menuToggle.setAttribute('aria-expanded', 'true');
  });
  menu.querySelector('.menu-close').addEventListener('click', () => closeMenu());
  menu.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeMenu();
  });
  menu.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      closeMenu(link.getAttribute('href'));
    });
  });
}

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
  item.addEventListener('click', () => selectService(index));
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

const periods = [...document.querySelectorAll('[data-period]')];
const price = document.querySelector('.price-placeholder');
periods.forEach((button) => {
  button.addEventListener('click', () => {
    periods.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    const period = button.dataset.period;
    price.textContent = period[0].toUpperCase() + period.slice(1) + ' pricing needed';
  });
});

const counts = {
  projects: document.querySelectorAll('.project').length,
  training: document.querySelectorAll('.training-record').length,
  skills: document.querySelectorAll('.skill-logos li').length
};

function animateCount(element) {
  const total = counts[element.dataset.count];
  const number = document.createElement('span');
  number.setAttribute('aria-hidden', 'true');
  const accessible = document.createElement('span');
  accessible.className = 'visually-hidden';
  accessible.textContent = total;
  element.replaceChildren(number, accessible);
  let start;
  function tick(time) {
    if (start === undefined) start = time;
    const progress = Math.min((time - start) / 1100, 1);
    number.textContent = Math.round(total * (1 - Math.pow(1 - progress, 3)));
    if (progress < 1) window.requestAnimationFrame(tick);
  }
  window.requestAnimationFrame(tick);
}

document.querySelectorAll('.count-value').forEach((element) => {
  element.textContent = counts[element.dataset.count];
});

if ('IntersectionObserver' in window && !motionPreference.matches) {
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .35 });
  document.querySelectorAll('.count-value').forEach((element) => countObserver.observe(element));

  const stripObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        stripObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .15 });
  document.querySelectorAll('.strip-image').forEach((element) => {
    element.classList.add('will-reveal');
    stripObserver.observe(element);
  });

  const reveals = document.querySelectorAll(
    '.section-label, .section-heading, .project, .project-index, .training-heading, .training-gallery, .training-record h3, .about-copy > p, .about-copy > h3, .background-tree > div, .counts > div, .award-row, .testimonial-stage, .pricing-content, .faq-item, .contact-section .shell'
  );
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .08 });
  reveals.forEach((element, index) => {
    element.style.setProperty('--delay', (index % 3) * 55 + 'ms');
    element.classList.add('will-reveal');
    revealObserver.observe(element);
  });

  if (window.matchMedia('(pointer: fine)').matches) {
    const cursor = document.createElement('div');
    cursor.className = 'view-cursor';
    cursor.textContent = 'VIEW';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.hidden = true;
    document.body.append(cursor);
    document.querySelectorAll('.project a').forEach((link) => {
      link.addEventListener('pointermove', (event) => {
        cursor.hidden = false;
        cursor.style.left = event.clientX + 'px';
        cursor.style.top = event.clientY + 'px';
      });
      link.addEventListener('pointerleave', () => { cursor.hidden = true; });
    });
  }
}
