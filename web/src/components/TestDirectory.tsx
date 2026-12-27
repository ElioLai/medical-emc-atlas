import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BookOpen, List, X } from 'lucide-react';
import { LAB_SCENES, TEST_ITEMS } from '../data/registry';
import { useLocale } from '../i18n/locale';
import { useActiveShortcut } from './useActiveShortcut';

interface TestDirectoryProps {
  activeScene: string;
  activeMode: string;
  onSelectScene: (scene: string, mode: string) => void;
}

export const TestDirectory = memo(function TestDirectory({ activeScene, activeMode, onSelectScene }: TestDirectoryProps) {
  const { tr, english } = useLocale();
  const [expanded, setExpanded] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null);
  const list = useActiveShortcut(activeMode, !expanded);

  // The shortcuts and the sheet share one set of buttons and one active test.
  useLayoutEffect(() => {
    if (!expanded) return;
    sheet.current?.showModal();
    const active = list.current?.querySelector<HTMLButtonElement>('.active');
    active?.focus({ preventScroll: true });
    active?.scrollIntoView({ block: 'nearest' });
  }, [expanded, list]);

  useEffect(() => {
    if (!expanded) return;
    const wide = window.matchMedia('(min-width: 1181px)');
    const dismiss = () => { if (wide.matches) sheet.current?.close(); };
    wide.addEventListener('change', dismiss);
    return () => wide.removeEventListener('change', dismiss);
  }, [expanded]);

  const select = (scene: string, mode: string) => {
    sheet.current?.close();
    setExpanded(false);
    // A selection near the foot of the list should reveal the new scene.
    const stage = document.getElementById('lab-lesson');
    const header = document.querySelector('.app-header');
    if (stage && header && stage.getBoundingClientRect().top < header.getBoundingClientRect().bottom) {
      stage.scrollIntoView({ block: 'start' });
    }
    onSelectScene(scene, mode);
  };

  const shortLabels: Record<string, string> = {
    're': tr('RE 低频 30M–1G'),
    're-hf': tr('RE 高频 1–6G 喇叭'),
    'rs': tr('RS 辐射抗扰'),
    'prox': tr('无线近场 28V/m'),
    'ce': tr('CE 传导发射'),
    'power': tr('谐波 / 闪烁'),
    'eft': tr('EFT 脉冲群'),
    'surge': tr('Surge 浪涌'),
    'cs': tr('CS 传导抗扰'),
    'dips': tr('Dips 电压暂降'),
    'pfmf': tr('PFMF 工频磁场'),
    'prox-mag': tr('Ed4.1 近场磁场'),
    contact: english ? 'ESD contact' : 'ESD 接触放电',
    air: english ? 'ESD air' : 'ESD 空气放电',
  };

  const tests = (
    <div id="lab-tests" ref={list} className="quick-test-bar" role="group" aria-label={tr("全部 EMC 测试项目一键直达")}>
      <div className="directory-heading">
        <strong>{tr('测试目录')}</strong>
        <span>{TEST_ITEMS.length}</span>
      </div>
      {LAB_SCENES.map(scene => (
        <div className="test-group" key={scene.id} role="group" aria-label={tr(scene.shortTitle)}>
          <strong>{tr(scene.shortTitle)}</strong>
          {scene.modes.map(mode => {
            const selected = activeMode === mode.id && activeScene === scene.id;
            return (
              <button type="button" key={mode.id} id={`lab-mode-${mode.id}`}
                title={tr(mode.label)} aria-pressed={selected}
                className={`quick-test-pill ${selected ? 'active' : ''}`}
                onClick={() => select(scene.id, mode.id)}>
                {shortLabels[mode.id] ?? tr(mode.label)}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );

  const guide = (
    <details className="lab-intro">
      <summary><BookOpen size={15} aria-hidden="true" /> {tr("实验室导览")}</summary>
      <p className="section-desc">
        {tr("完整涵盖辐射低频/1–6 GHz 喇叭高频、辐射抗扰度、无线近场、静电放电、传导发射/谐波闪烁、脉冲群/浪涌/传导抗扰/电压暂降及工频/近场磁场。支持一键切换")}{' '}
        <strong>{tr("台式 ↔ 落地式")}</strong> {tr("布置与")} <strong>L1 → L2 → L3</strong> {tr("分层教学。")}
      </p>
    </details>
  );

  return (
    <div className="test-directory" id="test-directory">
      <button type="button" className="directory-toggle" aria-expanded={expanded}
        aria-haspopup="dialog" aria-controls="test-sheet" onClick={() => setExpanded(true)}>
        <List size={18} aria-hidden="true" /> {tr('全部')}
      </button>
      {!expanded && tests}
      <div className="directory-guide">{guide}</div>
      <dialog ref={sheet} id="test-sheet" className="test-sheet" aria-labelledby="sheet-title"
        onClose={() => setExpanded(false)}
        onClick={e => { if (e.target === e.currentTarget) sheet.current?.close(); }}>
        <div>
          <div className="sheet-head">
            <h2 id="sheet-title">{tr('全部测试')}</h2>
            <button type="button" className="tool-button" aria-label={tr('关闭')} onClick={() => sheet.current?.close()}>
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          {expanded && tests}
          {guide}
        </div>
      </dialog>
    </div>
  );
});
