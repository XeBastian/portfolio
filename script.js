const projects = {
  brucke: {
    title: 'Brücke',
    type: 'Systems integration',
    description: 'Brücke is being developed as a controlled layer for validating, transforming and exchanging fiscal data between enterprise systems and Malawi Revenue Authority infrastructure.',
    link: 'https://korvexa.dev/work/brucke'
  },
  calendar: {
    title: 'Korvexa Calendar',
    type: 'Web product',
    description: 'A calendar that brings technology events, funding and opportunities together. It helps people discover and keep track of relevant dates.',
    link: 'https://calendar.korvexa.dev/'
  },
  mitengo: {
    title: 'Mitengo',
    type: 'Digital platform',
    description: 'Mitengo connects people who want to give trees with local growers in Malawi.',
    link: 'https://mitengo-app.vercel.app/'
  }
};

const dialog = document.querySelector('.project-dialog');
const closeButton = document.querySelector('.dialog-close');
let lastProjectButton;

document.querySelectorAll('[data-project]').forEach((button) => {
  button.addEventListener('click', () => {
    const project = projects[button.dataset.project];
    if (!project) return;

    lastProjectButton = button;
    dialog.querySelector('.dialog-image').src = button.querySelector('img').src;
    dialog.querySelector('.dialog-type').textContent = project.type;
    dialog.querySelector('#dialog-title').textContent = project.title;
    dialog.querySelector('.dialog-description').textContent = project.description;
    dialog.querySelector('.dialog-link').href = project.link;
    dialog.showModal();
  });
});

closeButton.addEventListener('click', () => dialog.close());

dialog.addEventListener('click', (event) => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener('close', () => {
  if (lastProjectButton) lastProjectButton.focus();
});
