import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { ArrowRight, Focus, Maximize2, Minimize2, X, ChevronDown } from 'lucide-react';
import { useLocale } from '../../i18n/locale';
import { initialChoice, useStudyChoice } from '../../useStudyChoice';
import type { EutMount } from '../labs/sceneTypes';
import type { Copy, Depth } from '../eft/lesson';

import { move, reveal } from '../eft/readerTools';
import { type PartId, type Mode, pick, partList, partName, tests } from './model';
import { topics } from './topics';
import { insights } from './insights';
import { principles } from './principles';
import { cases, firstIssue, scenario } from './cases';
import { Trouble } from './Trouble';
import { Flow } from './Flow';
import { Plot, Formula } from './Plot';
import { Basis } from './Basis';
import './study.css';

const depths: Depth[] = ['intro', 'physics', 'sources'];
interface ReaderProps {
  fix: boolean;
  mode: Mode;
  switchTo: (mode: Mode) => void;
  showExample: (part: PartId) => void;
  openPhysics: (part: PartId) => void;
  canFocus: boolean;

  picker: ReactNode;
  part: PartId;
  depth: Depth;
  select: (id: PartId) => void;
  setDepth: (depth: Depth) => void;
  close: () => void;
  focusPart: () => void;
  mount: EutMount;
  openRule: () => void;
  effects: boolean;
  toggleEffects: () => void;
  expanded: boolean;
  expand: () => void;
  webgl: boolean;
}
export function Reader({
  mode,
  switchTo,
  showExample,
  openPhysics,
  canFocus,
  fix,
  picker,
  part,
  depth,
  select,
  setDepth,
  close,
  focusPart,
  mount,
  openRule,
  effects,
  toggleEffects,
  expanded,
  expand,
  webgl,
}: ReaderProps) {
  const { english, tr } = useLocale();
  const t: Copy = (zh, en) => (english ? en : zh);

  const L = pick(english),
    order = partList(mode, mount);
  const name = L(partName(part, mode)),
    topic = topics[mode],
    note = insights[mode][part]!;
  const model = principles[note.concept];
  const extra = part === 'esd-gun' ? 'charge' : part === 'ce-receiver' && mode === 'ce' ? 'detector' : null;
  const [symptom, setSymptom] = useStudyChoice<number>('study-case.' + mode, firstIssue(mode), [0, 1, 2, 3]);
  const problems = cases[tests[mode]];
  const issue = problems[symptom];
  const pickCase = (i: number) => {
    const dest = scenario(mode, i);
    select(problems[i].pin);
    if (dest !== mode) {
      initialChoice('study-case.' + dest, i);
      switchTo(dest);
      requestAnimationFrame(() => document.getElementById('study-case-' + i)?.focus({ preventScroll: true }));
    } else {
      setSymptom(i);
      readFromTop();
    }
  };
  const roomForText = () => {
    // On short phones the full page scrolls. Keep the selected explanation visible.
    requestAnimationFrame(() => {
      const rail = heading.current;
      if (!rail || getComputedStyle(rail).overflowY !== 'visible') return;
      const bar = document.querySelector('.lesson-bar');
      if (!bar) return;
      const room = bar.getBoundingClientRect().top - rail.getBoundingClientRect().top;
      const reserve = Math.min(174, window.innerHeight * 0.3);
      if (room < reserve) window.scrollBy(0, reserve - room);
    });
  };
  const showDepth = (d: Depth) => {
    setDepth(d);
    roomForText();
    document.getElementById('eft-' + d)?.focus({ preventScroll: true });
  };
  useLayoutEffect(() => {
    if (fix) select(issue.pin);
  }, [fix, issue, select]);
  const index = order.indexOf(part);
  const next = order[(index + 1) % order.length];
  const heading = useRef<HTMLDivElement>(null);
  const readFromTop = () => {
    if (!heading.current) return;
    heading.current.scrollTop = 0;
    if (getComputedStyle(heading.current).overflowY === 'visible' && window.scrollY > 0) {
      const wrap = heading.current.closest('aside');
      if (wrap && wrap.getBoundingClientRect().top < 54)
        window.scrollBy(0, wrap.getBoundingClientRect().top - 54);
    }
  };
  useLayoutEffect(readFromTop, [part, depth, fix, symptom]);
  const zoom = t('聚焦', 'Focus') + ' · ' + name;
  const size = expanded ? t('同时看动画', 'Show animation') : t('展开阅读', 'Expand reading');
  return (
    <aside
      className="eft-reader"
      id="lab-notes"
      data-scenario={mode}
      aria-label={
        L(topic.title) + ' · ' + (fix ? t('整改思路', 'Troubleshooting') : t('原理解说', 'Principles'))
      }
    >
      <div className="eft-top">
        <div className="eft-head">
          {picker}
          <h2 aria-live="polite">
            {fix ? (
              <>
                <span className="study-long-heading">{t('整改思路', 'Troubleshooting')}</span>
                <span className="study-compact-heading">L4 Debug</span>
                <span className="fix-heading">{name}</span>
              </>
            ) : (
              name
            )}
          </h2>
          <button
            type="button"
            className="tool-button focus-part"
            disabled={!webgl || !canFocus}
            onClick={focusPart}
            title={zoom}
            aria-label={zoom}
          >
            <Focus size={18} />
          </button>
          <button
            type="button"
            className="tool-button eft-expand"
            aria-label={size}
            title={size}
            onClick={expand}
          >
            {expanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
          <button type="button" className="tool-button eft-close" onClick={close} aria-label={tr('关闭')}>
            <X size={20} />
          </button>
        </div>
        {fix ? (
          <div
            className="eft-control eft-tabs fix-tabs"
            role="tablist"
            aria-label={t('选择故障现象', 'Select a symptom')}
          >
            {problems.map((problem, s) => (
              <button
                key={s}
                id={'study-case-' + s}
                type="button"
                role="tab"
                aria-controls="eft-copy"
                aria-selected={symptom === s}
                tabIndex={symptom === s ? 0 : -1}
                onKeyDown={move}
                onClick={() => {
                  pickCase(s);
                  roomForText();
                }}
              >
                {L(problem.name)}
              </button>
            ))}
          </div>
        ) : (
          <div
            className="eft-control eft-tabs"
            role="tablist"
            aria-label={t('原理深度', 'Depth of explanation')}
          >
            {depths.map((d, i) => (
              <button
                type="button"
                key={d}
                id={'eft-' + d}
                role="tab"
                aria-selected={depth === d}
                aria-controls="eft-copy"
                tabIndex={depth === d ? 0 : -1}
                onKeyDown={move}
                onClick={() => showDepth(d)}
              >
                {[t('通俗理解', 'Intuition'), t('物理机制', 'Physics'), t('标准依据', 'Standards')][i]}
              </button>
            ))}
          </div>
        )}
      </div>
      <div
        role="tabpanel"
        tabIndex={0}
        id="eft-copy"
        aria-labelledby={fix ? 'study-case-' + symptom : 'eft-' + depth}
        ref={heading}
        className="eft-copy"
      >
        {fix ? (
          <Trouble
            key={symptom}
            mode={mode}
            index={symptom}
            part={part}
            webgl={webgl}
            showExample={showExample}
            openPhysics={openPhysics}
          />
        ) : (
          <article key={part + depth} data-part-id={part}>
            {depth === 'intro' ? (
              <>
                <h3>{L(note.ask)}</h3>
                <p>{L(note.story)}</p>
                <figure>
                  <Flow mode={mode} part={part} t={L} />
                  <figcaption>{L(topic.distinction)}</figcaption>
                </figure>
                {webgl && (
                  <div className="eft-watch">
                    <h4>
                      {t('跟着动画看', 'Watch the animation')} · {name}
                    </h4>
                    <p>{L(note.look)}</p>
                    <p>{L(topic.watch)}</p>
                    {!effects && (
                      <button className="eft-text" type="button" onClick={toggleEffects}>
                        {t('显示场与路径', 'Show fields and paths')}
                      </button>
                    )}
                  </div>
                )}
                <button type="button" className="eft-text" onClick={() => showDepth('physics')}>
                  {t('深入看物理机制', 'Explore the physics')} <ArrowRight size={16} />
                </button>
              </>
            ) : depth === 'physics' ? (
              <>
                <h3>{L(model.title)}</h3>
                <p>{L(note.why)}</p>
                <Plot id={note.concept} t={L} />
                <h4>{t('物理关系', 'Physical relationship')}</h4>
                <Formula formula={model.formula} />
                <p>{L(model.meaning)}</p>
                <h4>{t('模型的边界', 'Limits of the model')}</h4>
                <p>{L(model.caveat)}</p>
                {extra && (
                  <details
                    className="eft-more study-extra"
                    onToggle={(e) => {
                      const el = e.currentTarget;
                      if (el.open) reveal(el, el.querySelector('figure')!);
                    }}
                  >
                    <summary>
                      {L(principles[extra].title)}
                      <ChevronDown size={16} />
                    </summary>
                    <p>{L(principles[extra].meaning)}</p>
                    <Plot id={extra} t={L} />
                    <Formula formula={principles[extra].formula} />
                    <p>{L(principles[extra].caveat)}</p>
                  </details>
                )}
                <button type="button" className="eft-text" onClick={() => showDepth('sources')}>
                  {t('对照标准依据', 'Check the standards')} <ArrowRight size={16} />
                </button>
              </>
            ) : (
              <Basis mode={mode} part={part} openRule={openRule} />
            )}
          </article>
        )}
        <div className="eft-follow">
          {!fix && (
            <button
              type="button"
              className="eft-next"
              onClick={() => {
                select(next);
                heading.current?.focus({ preventScroll: true });
              }}
            >
              <span>
                {index === order.length - 1 ? t('回到起点', 'Start again') : t('下一个组件', 'Next part')}
              </span>
              <b>{L(partName(next, mode))}</b>
              <ArrowRight size={17} />
            </button>
          )}
          {webgl && (
            <div className="diagram-controls">
              <button type="button" aria-pressed={effects} onClick={toggleEffects}>
                {tr('场与路径')}
                <span className="switch" aria-hidden="true" />
              </button>
              <div className="diagram-key">
                <small>{tr('慢放示意 · 非实测时序或场强')}</small>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
