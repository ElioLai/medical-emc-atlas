import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { LanguageButton } from './LanguageButton';
import { useLocale } from '../i18n/locale';

export type Panel = 'test-directory' | 'lab-notes';

interface PanelProps {
  id: Panel | 'hand-options' | 'hand-path';
  title: string;
  compact: boolean;
  topic?: string;
  close: () => void;
  children: ReactNode;
}

export function LabPanel({ id, title, compact, topic, close, children }: PanelProps) {
  const { tr } = useLocale();
  const sheet = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const dialog = sheet.current;
    dialog?.showModal();
    const panel = body.current;
    const active = panel?.querySelector<HTMLButtonElement>('.quick-test-pill.active');
    // Keep the active mode on screen without scrolling the page or camera.
    if (panel && active) {
      const offset = active.getBoundingClientRect().top - panel.getBoundingClientRect().top;
      if (offset + active.offsetHeight > panel.clientHeight) panel.scrollTop = offset - panel.clientHeight / 2;
    }
    if (!compact && document.activeElement?.getAttribute('aria-controls') === id) {
      (active ?? panel?.parentElement?.querySelector('button'))?.focus({ preventScroll: true });
    }
    return () => dialog?.close();
  }, [compact, id]);

  useLayoutEffect(() => {
    if (topic && body.current) body.current.scrollTop = 0;
  }, [topic]);

  const content = (
    <div className="panel-content">
      <div className="panel-head">
        <h2>{title}</h2>
        {compact && <LanguageButton />}
        <button type="button" className="tool-button" aria-label={tr('关闭')} onClick={() => {
          close();
          if (!compact) document.querySelector<HTMLButtonElement>(`button[aria-controls="${id}"]`)?.focus({ preventScroll: true });
        }}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="panel-body" ref={body}>{children}</div>
    </div>
  );

  return compact ? (
    <dialog className="lab-sheet" ref={sheet} id={id} aria-label={title}
      onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
      {content}
    </dialog>
  ) : (
    <aside className="lab-panel" id={id} aria-label={title}>{content}</aside>
  );
}
