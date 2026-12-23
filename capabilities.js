const skillsOrb = document.querySelector('.footer-orb');
const skillsDisplay = document.querySelector('.skills-display');
const skillsList = document.querySelector('#skills-list');
const skillsReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const skillImages = new Map(
  [...document.querySelectorAll('.skill-logos li')].map((item) => [
    item.querySelector('span').textContent.trim().toLowerCase(),
    item.querySelector('img').src
  ])
);
const skillNames = [...skillsList.content.querySelectorAll('li')].map((item) => item.textContent.trim());
document.querySelectorAll('.skill-logos li span').forEach((item) => {
  const name = item.textContent.trim();
  if (!skillNames.some((skill) => skill.toLowerCase() === name.toLowerCase())) skillNames.push(name);
});
let skillTimer;
let skillIndex = 0;

function stopSkills() {
  window.clearTimeout(skillTimer);
  skillsDisplay.hidden = true;
  skillsDisplay.replaceChildren();
  skillsOrb.setAttribute('aria-expanded', 'false');
  skillIndex = 0;
}

function showSkills() {
  const names = skillNames.slice(skillIndex, skillIndex + 2);
  if (!names.length) {
    stopSkills();
    return;
  }

  const cards = names.map((name) => {
    const card = document.createElement('div');
    card.className = 'skill-burst-item';
    const source = skillImages.get(name.toLowerCase());
    if (source) {
      const icon = document.createElement('img');
      icon.src = source;
      icon.alt = '';
      card.append(icon);
    }
    const label = document.createElement('span');
    label.textContent = name;
    card.append(label);
    return card;
  });

  skillsDisplay.replaceChildren(...cards);
  skillsDisplay.hidden = false;
  skillsOrb.setAttribute('aria-expanded', 'true');
  skillIndex += 2;
  skillTimer = window.setTimeout(showSkills, skillsReducedMotion.matches ? 1600 : 1500);
}

skillsOrb.addEventListener('click', () => {
  if (skillsOrb.getAttribute('aria-expanded') === 'true') stopSkills();
  else showSkills();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && skillsOrb.getAttribute('aria-expanded') === 'true') stopSkills();
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) stopSkills();
  });
  observer.observe(skillsOrb);
}
