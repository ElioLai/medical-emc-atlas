import * as React from 'react';
import { useRef, useState, useEffect, useMemo } from 'react';
import {
  Hand,
  BookOpen,
  ChevronRight,
  Plus,
  Minus,
  RotateCcw,
  Tags,
  Box,
  Unplug,
  Info,
  Layers3,
  ArrowLeft,
  Route,
  SlidersHorizontal,
} from 'lucide-react';
import { LabPanel } from '../LabPanel';
import { useLocale } from '../../i18n/locale';
import { mountHand } from './viewer';
import type { BorrowCanvas } from './sharedCanvas';
import { Pick, Tool, ContactSection } from './HandControls';
import { HandReferences } from './HandReferences';
import { model, type HandOptions, type Mode } from './rules';
import './hand.css';

interface HandProps {
  mode: Mode;
  canvas: React.RefObject<BorrowCanvas | null>;
  compact: boolean;
  immersive: boolean;
  options: HandOptions;
  changeOptions: (value: HandOptions) => void;
}

export function HandDetail({ mode, canvas, compact, immersive, options, changeOptions }: HandProps) {
  const { english } = useLocale();
  const [marked, mark] = useState(true);
  const [sources, show] = useState(false),
    [sel, select] = useState(''),
    [flat, setFlat] = useState(false);
  const [tags, tag] = useState(true),
    [lost, setLost] = useState(false);
  const docked = !compact && !immersive;
  const [panel, setPanel] = useState({ docked, expanded: docked });
  // Enter a narrow view with its sheet closed, even after rotating a tablet.
  if (panel.docked !== docked) setPanel({ docked, expanded: docked });
  const { expanded } = panel;
  const expand = (open: boolean) => setPanel({ docked, expanded: open });
  const s = useMemo(() => model({ ...options, mode, english }), [options, mode, english]);
  const { t } = s;
  const vp = useRef<HTMLDivElement>(null),
    api = useRef<ReturnType<typeof mountHand>>(null);
  const change = (patch: Partial<HandOptions>) => {
    if (Object.entries(patch).every(([k, v]) => options[k as keyof HandOptions] === v)) return;
    if ('role' in patch || ('std' in patch && s.ce && s.patient)) select('');
    changeOptions({ ...options, ...patch });
  };
  const focus = (id: string) => {
    select(id);
    api.current?.view(id);
  };
  useEffect(() => {
    if (!vp.current) return;
    api.current = mountHand(vp.current, canvas.current, focus, setLost);
    return () => {
      api.current?.dispose();
      api.current = null;
    };
  }, [canvas]);
  useEffect(() => {
    api.current?.update(s);
  }, [s]);
  function reset() {
    setFlat(false);
    select('');
    api.current?.pose(false);
    api.current?.view('');
  }
  const ref = t('条款依据', 'References');
  const tip =
    s.grip && s.patient
      ? s.isolated
        ? t('仅握持区金属箔接操作者 RC。', 'Only grip foil connects to the operator RC.')
        : t('操作者握持区另贴箔，单独接一套 RC。', 'The operator grip foil has its own RC network.')
      : '';
  const contactEnabled = s.connected;
  const hasFoil = s.grip || (s.connected && !s.direct);
  const markText = t('标出模拟手', 'Show hand foil');
  const title = t('模拟手接线', 'Artificial hand');
  const [pathQuery] = useState(() =>
    matchMedia('(max-height: 640px), (max-width: 760px) and (max-height: 760px)')
  );
  const [short, tight] = useState(pathQuery.matches);
  const [pathOpen, setPathOpen] = useState(false);
  useEffect(() => {
    function resize() {
      tight(pathQuery.matches);
      setPathOpen(false);
    }
    pathQuery.addEventListener('change', resize);
    return () => pathQuery.removeEventListener('change', resize);
  }, [pathQuery]);
  const pending = (
    <span
      className="hand-pending"
      title={t(
        '局部接线示意，接法待确认。图中尺寸不用于试验布置。',
        'Wiring detail for review. Do not use these dimensions for setup.'
      )}
    >
      {t('接线待确认 · 非比例', 'Pending review · Not to scale')}
    </span>
  );
  const settings = t('接线设置', 'Wiring options');
  const settingsAction = expanded && !compact ? t('收起设置', 'Hide options') : settings;
  const pathLabel = t('接线顺序', 'Connection path');
  const shortTitle =
    s.grip && s.patient ? t('患者与操作者', 'Both') : s.grip ? t('手持端', 'Grip') : t('患者端', 'Patient');
  const refText = s.std === 'yy' ? 'YY 9706.102' : 'IEC 4.1';
  const backToAll = t('回到全景', 'Show all');
  const nodes = (
    <>
      {s.rows.map((row) => (
        <div key={row.key} className={'path ' + (row.grip ? 'green' : 'blue') + (row.omit ? ' omit' : '')}>
          <strong>{row.name}</strong>
          {row.points.map((p, i) => {
            const id = row.key + i;
            return (
              <React.Fragment key={id}>
                {i > 0 && <span className="connector" />}
                <button
                  data-id={id}
                  className="point"
                  disabled={lost}
                  aria-label={row.name + ' · ' + p}
                  aria-pressed={id === sel}
                  onClick={() => {
                    setPathOpen(false);
                    focus(sel === id ? '' : id);
                  }}
                >
                  {i === 0 ? (
                    marked && (row.grip || (s.connected && !s.direct)) ? (
                      <Hand className="hand-icon" />
                    ) : (
                      <em />
                    )
                  ) : i === 2 && row.omit ? (
                    <Unplug />
                  ) : null}
                  {p}
                </button>
              </React.Fragment>
            );
          })}
        </div>
      ))}
      <div className="rc-text">
        {s.branches > 0 ? (
          <>
            <span>{t('每套 RC', 'Each RC')}</span>
            <b>220 pF</b> ±20% <span>{t('串联', 'in series with')}</span>
            <b>510 Ω</b> ±10%
          </>
        ) : (
          <span>{t('当前患者支路不接 RC。', 'No RC on this patient branch.')}</span>
        )}
      </div>
    </>
  );
  return (
    <>
      <section className="hand-view" aria-labelledby="hand-title" data-lost={lost}>
        <div className="hand-heading">
          <div className="hand-context">
            <h2 id="hand-title">
              <Hand size={20} />
              {title}
            </h2>
            {pending}
          </div>
          <button
            className="hand-options-toggle"
            type="button"
            aria-expanded={expanded}
            aria-controls={expanded ? 'hand-options' : undefined}
            title={settingsAction}
            aria-label={settingsAction}
            aria-haspopup={compact ? 'dialog' : undefined}
            onClick={() => expand(!expanded)}
          >
            <SlidersHorizontal size={17} />
            <span>{settingsAction}</span>
            <ChevronRight size={15} />
          </button>
        </div>
        <div
          className="hand-visual"
          id="visual"
          role="group"
          ref={vp}
          aria-label={t(
            '拖动旋转，双指或滚轮缩放。点选节点查看细节。',
            'Orbit by dragging. Pinch or scroll to zoom. Select a node for details.'
          )}
        />
        {lost && (
          <div className="hand-fallback" role="status">
            <Box />
            <b>{t('当前无法显示 3D', '3D unavailable')}</b>
            {t('可切换接法并查看接线顺序。', 'Open wiring options to compare the paths below.')}
          </div>
        )}
        <div className="hand-controls" role="group" aria-label={t('视图控制', 'View controls')}>
          <div className="hand-dock">
            {hasFoil ? (
              <button
                className="mark-key"
                id="mark"
                aria-pressed={marked}
                aria-label={markText}
                title={
                  marked
                    ? t(
                        '紫色斜纹标出模拟手金属箔，点此还原银色',
                        'Purple hatching marks the hand foil. Restore the silver finish'
                      )
                    : markText
                }
                onClick={() => {
                  mark(!marked);
                  api.current?.key(!marked);
                }}
              >
                <Hand />
                <span>{t('标出模拟手', 'Hand foil')}</span>
              </button>
            ) : (
              <span className="no-foil">{t('无模拟手箔', 'No hand foil')}</span>
            )}
            <Tool
              id="labels"
              action={() => {
                api.current?.labels(!tags);
                tag(!tags);
              }}
              active={tags}
              title={t('切换标注', 'Toggle labels')}
            >
              <Tags />
            </Tool>
            <i />
            <button
              id="orbit"
              aria-label={t('立体视图', '3D view')}
              aria-pressed={!flat}
              onClick={() => {
                api.current?.pose(false);
                setFlat(false);
              }}
            >
              <Box />
              <span>{t('立体', '3D')}</span>
            </button>
            <button
              id="plan"
              aria-label={t('俯视图', 'Top view')}
              aria-pressed={flat}
              onClick={() => {
                api.current?.pose(true);
                setFlat(true);
              }}
            >
              <Layers3 />
              <span>{t('俯视', 'Top')}</span>
            </button>
            <i />
            <Tool id="reset" action={reset} title={t('恢复视角', 'Reset view')}>
              <RotateCcw />
            </Tool>
            <Tool id="out" action={() => api.current?.zoom(-1)} title={t('缩小', 'Zoom out')}>
              <Minus />
            </Tool>
            <Tool id="in" action={() => api.current?.zoom(1)} title={t('放大', 'Zoom in')}>
              <Plus />
            </Tool>
          </div>
        </div>
        <section className="hand-routes" aria-label={t('接线顺序', 'Terminations')}>
          <div className="route-head" data-compact={short}>
            {short ? (
              <button
                type="button"
                className="show-path"
                aria-haspopup="dialog"
                aria-expanded={pathOpen}
                onClick={() => setPathOpen(true)}
              >
                <Route />
                {pathLabel}
                <ChevronRight />
              </button>
            ) : (
              <b>
                <Route />
                {pathLabel}
              </b>
            )}
            <span className="route-subtitle">
              {sel && !lost ? (
                <button id="unfocus" onClick={() => focus('')}>
                  <ArrowLeft />
                  {backToAll}
                </button>
              ) : (
                <button id="hand-quick" onClick={() => expand(!expanded)} aria-label={settings}>
                  {refText}
                  <i />
                  {shortTitle}
                  <ChevronRight />
                </button>
              )}
            </span>
            <button
              className="hand-references"
              id="sources"
              title={ref}
              aria-label={ref}
              onClick={() => show(true)}
            >
              <BookOpen />
              <span>{ref}</span>
            </button>
          </div>
          {!short && nodes}
          {short && pathOpen && (
            <LabPanel id="hand-path" compact title={pathLabel} close={() => setPathOpen(false)}>
              <div className="path-body">
                {pending}
                {nodes}
              </div>
            </LabPanel>
          )}
        </section>
      </section>
      {expanded && (
        <LabPanel id="hand-options" compact={compact} title={settings} close={() => expand(false)}>
          <div className="hand-settings">
            {compact && pending}
            <div className="choices">
              <div className="select">
                <h2>{t('对照标准', 'Standard')}</h2>
                <Pick<HandOptions['std']>
                  name="std"
                  label={t('对照标准', 'Standard')}
                  value={s.std}
                  choices={[
                    ['yy', 'YY 9706.102'],
                    ['iec', 'IEC 4.1'],
                  ]}
                  choose={(std) => change({ std })}
                />
              </div>
              <div className="select">
                <h2>{t('连接对象', 'Coupling point')}</h2>
                <Pick<HandOptions['role']>
                  name="role"
                  label={t('连接对象', 'Coupling point')}
                  value={s.role}
                  choices={[
                    ['patient', t('患者端', 'Patient')],
                    ['grip', t('手持端', 'Grip')],
                    ['both', t('两者', 'Both')],
                  ]}
                  choose={(role) => change({ role })}
                />
              </div>
              {contactEnabled && (
                <div className="select">
                  <h2>{t('患者接触方式', 'Patient contact')}</h2>
                  <Pick<HandOptions['contact']>
                    name="contact"
                    label={t('患者接触方式', 'Patient contact')}
                    value={s.contact}
                    choices={[
                      ['foil', t('非导电', 'Non-conductive')],
                      ['direct', t('导电', 'Conductive')],
                      ['insulated', t('绝缘例外', 'Exception')],
                    ]}
                    choose={(contact) => change({ contact })}
                  />
                </div>
              )}
            </div>
            <div className="reading" aria-live="polite">
              <div className="method">
                <small>{s.title}</small>
                <h3>{s.method}</h3>
                <p>{s.explain}</p>
                {tip && <p className="tip">{tip}</p>}
                {s.connected && (s.insulated || sel === 'p0' || lost) && <ContactSection s={s} />}
              </div>
              <div className="why">
                <h4>
                  <Info />
                  {s.mode.toUpperCase()} · {t('试验要点', 'Test setup')}
                </h4>
                <p>{s.test}</p>
              </div>
              <button className="cite" onClick={() => show(true)}>
                <BookOpen size={17} />
                <span>{s.clause}</span>
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </LabPanel>
      )}
      {sources && <HandReferences s={s} close={() => show(false)} />}
    </>
  );
}
