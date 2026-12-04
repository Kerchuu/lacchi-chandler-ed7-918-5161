'use strict';

for (const comparison of document.querySelectorAll('.comparison')) {
  const range = comparison.querySelector('.comparison-range');
  const options = comparison.nextElementSibling;
  const buttons = options.querySelectorAll('button[data-view]');

  const sync = () => {
    const percent = Number(range.value);
    comparison.style.setProperty('--comparison', `${percent}%`);
    range.setAttribute('aria-valuetext', `${percent}% ${comparison.dataset.reference}, ${100 - percent}% concept`);
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.view === range.value));
    }
  };

  range.addEventListener('input', sync);
  for (const button of buttons) {
    button.addEventListener('click', () => {
      range.value = button.dataset.view;
      sync();
    });
  }
  sync();
  range.hidden = false;
  options.hidden = false;
}

for (const motionStudy of document.querySelectorAll('.motion-study')) {
  motionStudy.addEventListener('toggle', () => {
    if (!motionStudy.open) motionStudy.querySelector('video').pause();
  });
}
