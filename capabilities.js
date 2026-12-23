const skillsOrb = document.querySelector('.footer-orb');
const skillsDialog = document.querySelector('.capabilities-dialog');
const skillsClose = document.querySelector('.capabilities-close');
const skillsReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let skillsClosing = false;

if (skillsOrb && skillsDialog && typeof skillsDialog.showModal === 'function') {
  skillsOrb.addEventListener('click', () => {
    const orb = skillsOrb.getBoundingClientRect();
    skillsDialog.style.setProperty('--orb-x', orb.left + orb.width / 2 - window.innerWidth / 2 + 'px');
    skillsDialog.style.setProperty('--orb-y', orb.top + orb.height / 2 - window.innerHeight / 2 + 'px');
    skillsDialog.showModal();
    skillsOrb.setAttribute('aria-expanded', 'true');
  });

  function closeSkills() {
    if (skillsClosing) return;
    skillsClosing = true;
    const finish = () => {
      skillsDialog.close();
      skillsDialog.classList.remove('is-closing');
      skillsOrb.setAttribute('aria-expanded', 'false');
      skillsClosing = false;
      skillsOrb.focus({ preventScroll: true });
    };
    if (skillsReducedMotion) finish();
    else {
      skillsDialog.classList.add('is-closing');
      window.setTimeout(finish, 480);
    }
  }

  skillsClose.addEventListener('click', closeSkills);
  skillsDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeSkills();
  });
  skillsDialog.addEventListener('click', (event) => {
    if (event.target !== skillsDialog) return;
    const bounds = skillsDialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) closeSkills();
  });
}
