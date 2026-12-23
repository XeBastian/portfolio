const menuMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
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
  if (menuMotionPreference.matches) finish();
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

