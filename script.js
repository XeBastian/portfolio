const scenes = document.querySelectorAll('.section');

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('is-waiting');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  scenes.forEach((scene) => {
    scene.classList.add('reveal', 'is-waiting');
    observer.observe(scene);
  });
}
