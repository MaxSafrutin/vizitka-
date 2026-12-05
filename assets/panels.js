'use strict';

for (const trigger of document.querySelectorAll('[data-panel]')) {
  const panel = document.getElementById(trigger.dataset.panel);
  trigger.addEventListener('click', () => {
    panel.showModal();
    document.body.classList.add('modalOpen');
  });
  panel.querySelector('[data-panel-close]').addEventListener('click', () => panel.close());
  panel.addEventListener('close', () => {
    document.body.classList.remove('modalOpen');
    trigger.focus({ preventScroll: true });
  });
  panel.addEventListener('click', event => {
    if (event.target !== panel) return;
    const bounds = panel.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom;
    if (outside) panel.close();
  });
}
