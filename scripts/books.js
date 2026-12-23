const bookCovers = [...document.querySelectorAll('.book-cover')];
const bookPreview = document.createElement('div');
bookPreview.className = 'book-preview';
bookPreview.setAttribute('aria-hidden', 'true');
bookPreview.hidden = true;
document.body.append(bookPreview);
let pinnedBook = null;

function previewBook(cover) {
  const bounds = cover.getBoundingClientRect();
  const width = Math.min(bounds.width * 3, 280, window.innerWidth - 24, (window.innerHeight - 72) / 1.5);
  const height = width * 1.5 + 36;
  const left = Math.max(12, Math.min(window.innerWidth - width - 12, bounds.left + bounds.width / 2 - width / 2));
  const top = Math.max(12, Math.min(window.innerHeight - height - 12, bounds.bottom - height));
  const image = cover.querySelector('img').cloneNode();
  image.removeAttribute('loading');
  const title = document.createElement('span');
  title.textContent = cover.getAttribute('aria-label');
  bookPreview.replaceChildren(image, title);
  bookPreview.style.width = width + 'px';
  bookPreview.style.left = left + 'px';
  bookPreview.style.top = top + 'px';
  bookPreview.hidden = false;
}

function closeBookPreview() {
  pinnedBook = null;
  bookPreview.hidden = true;
  bookCovers.forEach((cover) => cover.setAttribute('aria-pressed', 'false'));
}

bookCovers.forEach((cover) => {
  cover.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' && !pinnedBook) previewBook(cover);
  });
  cover.addEventListener('pointerleave', () => { if (!pinnedBook) bookPreview.hidden = true; });
  cover.addEventListener('focus', () => { if (!pinnedBook) previewBook(cover); });
  cover.addEventListener('blur', () => { if (!pinnedBook) bookPreview.hidden = true; });
  cover.addEventListener('click', () => {
    const wasPinned = pinnedBook === cover;
    closeBookPreview();
    if (!wasPinned) {
      pinnedBook = cover;
      cover.setAttribute('aria-pressed', 'true');
      previewBook(cover);
    }
  });
});
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeBookPreview(); });
document.addEventListener('click', (event) => { if (!event.target.closest('.book-cover')) closeBookPreview(); });
window.addEventListener('resize', closeBookPreview);
