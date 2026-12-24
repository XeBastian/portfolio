const podcastList = document.querySelector('.podcast-list');
const podcastToggle = podcastList.querySelector('.podcast-toggle');

podcastToggle.addEventListener('click', () => {
  const expanded = podcastList.classList.toggle('is-expanded');
  podcastToggle.setAttribute('aria-expanded', String(expanded));
  podcastToggle.textContent = expanded ? 'Less' : 'More';
});
