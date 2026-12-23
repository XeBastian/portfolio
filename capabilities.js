const skillsOrb = document.querySelector('.footer-orb');
const skillsDialog = document.querySelector('.capabilities-dialog');
const skillsClose = document.querySelector('.capabilities-close');
const skillsReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let skillsClosing = false;
let skillsOpening = false;

async function fireSkills(orb) {
  if (skillsReducedMotion || !Element.prototype.animate) return;
  const icons = [...document.querySelectorAll('.skill-logos img')];
  const particles = icons.map((icon, index) => {
    const particle = document.createElement('img');
    particle.src = icon.src;
    particle.alt = '';
    particle.className = 'skill-particle';
    particle.style.left = orb.left + orb.width / 2 + 'px';
    particle.style.top = orb.top + orb.height / 2 + 'px';
    document.body.append(particle);
    const angle = Math.PI * (1.1 + (index % 8) / 8 * .8);
    const distance = 130 + (index % 4) * 48;
    const x = Math.max(24, Math.min(innerWidth - 24, orb.left + orb.width / 2 + Math.cos(angle) * distance)) - orb.left - orb.width / 2;
    const y = Math.max(24, orb.top + orb.height / 2 + Math.sin(angle) * distance) - orb.top - orb.height / 2;
    const animation = particle.animate([
      { transform: 'translate(-50%, -50%) scale(.1)', opacity: 0 },
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: .2 },
      { transform: 'translate(calc(-50% + ' + x + 'px), calc(-50% + ' + y + 'px)) rotate(' + (index % 2 ? 22 : -22) + 'deg) scale(.65)', opacity: 0 }
    ], { duration: 430, delay: index * 9, easing: 'cubic-bezier(.15,.65,.3,1)' });
    return animation.finished.catch(() => {}).finally(() => particle.remove());
  });
  await Promise.all(particles);
}

if (skillsOrb && skillsDialog && typeof skillsDialog.showModal === 'function') {
  skillsOrb.addEventListener('click', async () => {
    if (skillsOpening || skillsDialog.open) return;
    skillsOpening = true;
    const orb = skillsOrb.getBoundingClientRect();
    await fireSkills(orb);
    skillsDialog.style.setProperty('--orb-x', orb.left + orb.width / 2 - window.innerWidth / 2 + 'px');
    skillsDialog.style.setProperty('--orb-y', orb.top + orb.height / 2 - window.innerHeight / 2 + 'px');
    skillsDialog.showModal();
    skillsOpening = false;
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
