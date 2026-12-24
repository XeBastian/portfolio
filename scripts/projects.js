const projectTrack = document.querySelector('.project-grid');
const projectCards = [...projectTrack.children];
projectCards.forEach((card, index) => {
  card.querySelector('.project-image').dataset.projectNumber = String(index + 1).padStart(2, '0');
});

function makeProjectCopies() {
  return projectCards.map((card) => {
    const copy = card.cloneNode(true);
    copy.classList.remove('will-reveal');
    copy.classList.add('is-visible');
    copy.setAttribute('aria-hidden', 'true');
    copy.dataset.carouselCopy = 'true';
    copy.querySelectorAll('a').forEach((link) => { link.tabIndex = -1; });
    return copy;
  });
}

const projectCopiesBefore = makeProjectCopies();
const projectCopiesAfter = makeProjectCopies();
projectTrack.prepend(...projectCopiesBefore);
projectTrack.append(...projectCopiesAfter);

function projectSetWidth() {
  const first = projectCards[0].getBoundingClientRect();
  const last = projectCards.at(-1).getBoundingClientRect();
  const gap = parseFloat(getComputedStyle(projectTrack).columnGap) || 0;
  return last.right - first.left + gap;
}

function centerProjectSet() {
  projectTrack.scrollLeft = projectSetWidth();
}

let projectScrollFrame = 0;
projectTrack.addEventListener('scroll', () => {
  if (projectScrollFrame) return;
  projectScrollFrame = window.requestAnimationFrame(() => {
    const setWidth = projectSetWidth();
    if (projectTrack.scrollLeft < setWidth * .5) projectTrack.scrollLeft += setWidth;
    if (projectTrack.scrollLeft > setWidth * 1.5) projectTrack.scrollLeft -= setWidth;
    projectScrollFrame = 0;
  });
}, { passive: true });

projectTrack.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const direction = event.key === 'ArrowRight' ? 1 : -1;
  const card = projectCards[0];
  const gap = parseFloat(getComputedStyle(projectTrack).columnGap) || 0;
  projectTrack.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'smooth' });
});

projectTrack.addEventListener('wheel', (event) => {
  if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
  event.preventDefault();
  projectTrack.scrollLeft += event.deltaY;
}, { passive: false });

centerProjectSet();
window.addEventListener('resize', centerProjectSet);
