import type { KeyboardEvent } from 'react';

export function move(e: KeyboardEvent<HTMLButtonElement>) {
  const buttons = Array.from(e.currentTarget.parentElement!.querySelectorAll('button'));
  const index = buttons.indexOf(e.currentTarget);
  const n = buttons.length;
  const dest =
    e.key === 'ArrowRight'
      ? (index + 1) % n
      : e.key === 'ArrowLeft'
        ? (index + n - 1) % n
        : e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? n - 1
            : null;
  if (dest !== null) {
    e.preventDefault();
    buttons[dest].focus();
    buttons[dest].click();
  }
}

// Small displays either scroll the reader or the whole document. Keep both
// choices visible when a new explanation would fall below the fold.
export function reveal(start: HTMLElement, target: HTMLElement) {
  const rail = start.closest<HTMLElement>('.eft-copy');
  if (!rail) return;
  const page = getComputedStyle(rail).overflowY === 'visible';
  const top = page
    ? document.querySelector('.eft-top')!.getBoundingClientRect().height +
      document.querySelector('.header-inner')!.getBoundingClientRect().height +
      6
    : rail.getBoundingClientRect().top;
  const bottom = page
    ? window.innerHeight -
      document.querySelector('.lesson-bar')!.getBoundingClientRect().height -
      (parseFloat(getComputedStyle(document.querySelector('.lesson-bar')!).bottom) || 0)
    : rail.getBoundingClientRect().bottom;
  const delta = start.getBoundingClientRect().top - top - 5;
  if (target.getBoundingClientRect().bottom < bottom - 4 && delta >= -6) return;
  if (page) window.scrollBy(0, delta);
  else rail.scrollTop += delta;
}
