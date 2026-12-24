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
let previousSkillIndex = -1;

function hideSkill() {
  window.clearTimeout(skillTimer);
  skillsDisplay.hidden = true;
  skillsDisplay.replaceChildren();
  skillsOrb.setAttribute('aria-expanded', 'false');
}

function showSkill() {
  if (!skillNames.length) return;
  const availableCount = skillNames.length - (previousSkillIndex >= 0 ? 1 : 0);
  let skillIndex = Math.floor(Math.random() * availableCount);
  if (previousSkillIndex >= 0 && skillIndex >= previousSkillIndex) skillIndex += 1;
  previousSkillIndex = skillIndex;
  const name = skillNames[skillIndex];
  if (!name) return;
  window.clearTimeout(skillTimer);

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

  skillsDisplay.replaceChildren(card);
  skillsDisplay.hidden = false;
  const orb = skillsOrb.getBoundingClientRect();
  const target = skillsDisplay.getBoundingClientRect();
  card.style.setProperty('--shot-x', (orb.left + orb.width / 2 - target.left - target.width / 2) + 'px');
  card.style.setProperty('--shot-y', (orb.top + orb.height / 2 - target.top - card.offsetHeight / 2) + 'px');
  skillsOrb.setAttribute('aria-expanded', 'true');
  skillTimer = window.setTimeout(hideSkill, skillsReducedMotion.matches ? 3500 : 2300);
}

skillsOrb.addEventListener('click', showSkill);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') hideSkill();
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) hideSkill();
  });
  observer.observe(skillsOrb);
}
