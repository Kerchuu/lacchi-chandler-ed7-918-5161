'use strict';

for (const comparison of document.querySelectorAll('.comparison')) {
  const range = comparison.querySelector('.comparison-range');
  const beforeLabel = comparison.querySelector('.label-before');
  const afterLabel = comparison.querySelector('.label-after');

  const sync = () => {
    const percent = Number(range.value);
    comparison.style.setProperty('--comparison', `${percent}%`);
    range.setAttribute('aria-valuetext', `${percent}% archived homepage, ${100 - percent}% concept`);
    beforeLabel.hidden = percent < 26;
    afterLabel.hidden = percent > 74;
  };

  range.addEventListener('input', sync);
  sync();
  range.hidden = false;
}
