import { useLayoutEffect, useRef } from 'react';
import { useLocale } from '../i18n/locale';

// Keep the selected test or part visible when a list becomes a horizontal
// strip. Scroll only the strip so a language or layout change keeps the page still.
export function useActiveShortcut(selection: string, enabled = true) {
  const list = useRef<HTMLDivElement>(null);
  const { english } = useLocale();

  useLayoutEffect(() => {
    const strip = list.current;
    if (!strip || !enabled) return;
    const reveal = () => {
      const width = strip.clientWidth;
      if (!width || strip.scrollWidth <= width) return;
      const button = strip.querySelector<HTMLButtonElement>('button[aria-pressed=true]');
      if (!button) return;
      const offset = button.getBoundingClientRect().left - strip.getBoundingClientRect().left;
      if (offset < 0 || offset + button.offsetWidth > width) {
        strip.scrollLeft += offset - (width - button.offsetWidth) / 2;
      }
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [enabled, english, selection]);

  return list;
}
