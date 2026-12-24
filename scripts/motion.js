const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

const counts = {
  projects: document.querySelectorAll('.project').length,
  training: document.querySelectorAll('.training-record').length,
  skills: document.querySelectorAll('.skill-logos li').length
};

function displayCount(element) {
  const total = counts[element.dataset.count];
  const minimum = Number(element.dataset.minimum);
  return minimum && total >= minimum ? { value: minimum, suffix: '+' } : { value: total, suffix: '' };
}

function animateCount(element) {
  const { value: total, suffix } = displayCount(element);
  const number = document.createElement('span');
  number.setAttribute('aria-hidden', 'true');
  const accessible = document.createElement('span');
  accessible.className = 'visually-hidden';
  accessible.textContent = total + suffix;
  element.replaceChildren(number, accessible);
  let start;
  function tick(time) {
    if (start === undefined) start = time;
    const progress = Math.min((time - start) / 1100, 1);
    number.textContent = Math.round(total * (1 - Math.pow(1 - progress, 3))) + (progress === 1 ? suffix : '');
    if (progress < 1) window.requestAnimationFrame(tick);
  }
  window.requestAnimationFrame(tick);
}

document.querySelectorAll('.count-value').forEach((element) => {
  const { value, suffix } = displayCount(element);
  element.textContent = value + suffix;
});

if ('IntersectionObserver' in window && !motionPreference.matches) {
  const heroCollage = document.querySelector('.hero-collage');
  heroCollage.classList.add('will-enter');
  const collageObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-entered');
        collageObserver.unobserve(entry.target);
      }
    });
  }, { threshold: .2 });
  collageObserver.observe(heroCollage);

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
    '.section-label, .section-heading, .project, .project-index, .training-heading, .training-gallery, .training-record h3, .about-copy > p, .about-copy > h3, .background-tree > div, .counts > div, .award-row, .testimonial-stage, .faq-item, .contact-section .shell'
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
