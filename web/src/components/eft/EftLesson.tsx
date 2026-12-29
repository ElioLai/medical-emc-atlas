import {
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from 'react';
import { ArrowRight, ChevronDown, ExternalLink, Focus, Maximize2, Minimize2, SkipBack, X } from 'lucide-react';
import { TEST_ITEMS } from '../../data/registry';
import { useLocale } from '../../i18n/locale';
import type { EutMount, LabTelemetry } from '../labs/sceneTypes';
import { lesson, order, type Copy, type Depth, type Part, type Route } from './lesson';
import { Experiment, StoryDrawing, Timing } from './Figures';
import { EftFix, type FixProps } from './EftFix';
import { faultLabels, symptoms } from './troubleshoot';
import {move} from './readerTools';
import './eft.css';
import './fix.css';

const eft = TEST_ITEMS.find((test) => test.id === 'eft')!;
const links = [
  ['GB/T 17626.4—2018', 'https://std.samr.gov.cn/gb/search/gbDetailedCNF?id=71F772D82DE6D3A7E05397BE0A0AB82A'],
  ['IEC 61000-4-4:2012', 'https://webstore.iec.ch/en/publication/4222'],
  ['YY 9706.102—2021', 'https://std.samr.gov.cn/hb/search/stdHBDetailed?id=BFEAFC933D025285E05397BE0A0A7BFB'],
  ['IEC 60601-1-2 Ed 4.1', 'https://webstore.iec.ch/en/publication/67554'],
];
const depths: Depth[] = ['intro', 'physics', 'sources'];
export function EftTrack({
  ref,
  route,
  setRoute,
  replay,
  playing,
  effects,
  enable,
}: {
  ref: Ref<(reading: LabTelemetry) => void>;
  route: Route;
  setRoute: (v: Route) => void;
  replay: () => void;
  playing: boolean;
  effects: boolean;
  enable: () => void;
}) {
  const { english } = useLocale();
  const t: Copy = (zh, en) => (english ? en : zh);
  const [live, setLive] = useState<LabTelemetry | null>(null);
  useImperativeHandle(ref, () => setLive, []);
  const signal = live?.diagramPhase === '信号线耦合夹';
  const isReturn = live?.eftReturning;
  const phase = isReturn
    ? t('参考面回流', 'Return via GRP')
    : signal
      ? t('信号线注入', 'Signal injection')
      : t('电源线注入', 'Power injection');
  const restart = t('从头播放当前路径', 'Replay this path');
  if (!effects)
    return (
      <div className="eft-track">
        <button className="eft-text" type="button" onClick={enable}>
          {t('显示注入与回流路径', 'Show injection and return')}
        </button>
      </div>
    );
  return (
    <div className="eft-track">
      <div className="eft-route" role="group" aria-label={t('选择演示路径', 'Choose a route')}>
        {(['auto', 'power', 'signal'] as const).map((key, i) => (
          <button type="button" key={key} aria-pressed={route === key} onClick={() => setRoute(key)}>
            {[t('交替', 'Auto'), t('电源线', 'Power'), t('信号线', 'Signal')][i]}
          </button>
        ))}
      </div>
      <div className="eft-live" data-return={!!isReturn} data-paused={!playing}>
        <ArrowRight size={17} aria-hidden="true" />
        <span>{phase}</span>
        <small>{t('慢放示意', 'Illustration')}</small>
      </div>
      <button
        className="tool-button eft-replay"
        type="button"
        onClick={replay}
        title={restart}
        aria-label={restart}
      >
        <SkipBack size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

function Sources({ id, t, mount, openRule }: { id: Part; t: Copy; mount: EutMount; openRule: () => void }) {
  const { tr } = useLocale();
  const copy = lesson(t, id);
  const floor = mount === 'floor';
  const setup = id === 'ci-eut' || id === 'ci-grp';
  return (
    <>
      <h3>{copy.sourceTitle}</h3>
      <div className="eft-ref">
        <b>IEC 61000-4-4:2012</b>
        <span>
          {copy.cite} · {copy.figure}
        </span>
      </div>
      <p>{copy.basis}</p>
      {id === 'ci-generator' && (
        <figure>
          <Timing t={t} />
          <figcaption>
            {t(
              '上升沿取峰值的 10% 至 90%。脉宽取上升沿与下降沿两个半峰点的时间差。曲线为读图示意。',
              'Rise time spans 10% to 90% of peak. Width is measured between the two half-peak crossings. Illustrative curve.',
            )}
          </figcaption>
        </figure>
      )}
      <h4>{t('对应的国标方法', 'Chinese test method')}</h4>
      <p>
        {t(
          'GB/T 17626.4—2018 等同采用 IEC 61000-4-4:2012。上方图号和页码按 IEC 版标注。',
          'GB/T 17626.4—2018 adopts IEC 61000-4-4:2012 identically. Figure and page references above use the IEC edition.',
        )}
      </p>
      {id === 'ci-cdn' && (
        <p>
          {t(
            '查 GB/T 17626.4—2018 第 6.3 节时，先找受试侧和供电侧，再辨认发生器接入点。主动画只跟踪受试侧。',
            'In GB/T 17626.4—2018 §6.3, identify the EUT and supply sides, then locate the generator input. The main animation tracks the EUT side.',
          )}
        </p>
      )}
      {id === 'ci-clamp' && (
        <p>
          {t(
            '对照 GB/T 17626.4—2018 第 6.4 节。青色同轴线将发生器接到靠近 EUT 一端的夹板，蓝色箭头分两段追踪馈线与受扰信号线。',
            'Compare GB/T 17626.4—2018 §6.4. The teal coax feeds the clamp end nearest the EUT, and the blue arrow traces the feed and disturbed signal cable in two segments.',
          )}
        </p>
      )}
      {setup && (
        <div className="eft-sample">
          <b>
            {t('当前动画', 'Current animation')} ·{' '}
            {floor ? t('落地式', 'Floor-standing') : t('台式', 'Tabletop')}
          </b>
          <p>
            {t('支座标称高度 0.1 m，示例耦合线长', 'Nominal support height 0.1 m. Example lead length')}{' '}
            {floor ? '1.0' : '0.5'} m
            {t(
              '。切换样品形态可比较两种示例。图 12 描述双设备系统，当前仅画单台主机。',
              '. Toggle the mount to compare. Figure 12 depicts a two-unit system. Only one unit is drawn here.',
            )}
          </p>
          <small>
            {t('项目布置记录 · GB/T 17626.4—2018 §7.3.1', 'Project setup record · GB/T 17626.4—2018 §7.3.1')}
          </small>
        </div>
      )}
      <h4>{t('工程解释', 'Engineering interpretation')}</h4>
      <p>{copy.inference}</p>
      <section className="eft-med">
        <h4>{t('医疗设备怎么选等级？', 'Which medical test level applies?')}</h4>
        <div className="eft-ref">
          <b>YY 9706.102—2021</b>
          <span>{t('表 2 · 印刷第 15 页 · 项目已核记录', 'Table 2 · p. 15 · Reviewed project entry')}</span>
        </div>
        <p>{tr(eft.yy9706.generalLevel)}</p>
        <p>
          {t(
            '先确认设备有哪些受试端口，再分别考虑正、负极性。普通信号线要查线长条件。患者耦合电缆另查 §6.2.4.2，不能直接套用夹具演示。',
            'Identify applicable ports and both polarities. Check cable-length conditions for signal lines. Review §6.2.4.2 separately for patient-coupled cables.',
          )}
        </p>
        <div className="eft-ref" data-draft="true">
          <b>IEC 60601-1-2 Ed 4.1</b>
          <span>
            {t('§8.9 · 表 5/6/8（IEC 60601-1-2:2014+A1:2020 第 35、37、39 页）· 已核原版', '§8.9 · Tables 5/6/8 (IEC 60601-1-2:2014+A1:2020 pp. 35, 37, 39) · Original verified')}
          </span>
        </div>
        <p>
          {t(
            'IEC 60601-1-2:2014+AMD1:2020 表 5/6/8 固定采用 100 kHz 重复频率；YY 9706.102 引用的 GB/T 17626.4 允许 5 kHz 或 100 kHz，切勿不加区分直接套用。',
            'IEC 60601-1-2:2014+AMD1:2020 Tables 5, 6 and 8 fix the repetition rate at 100 kHz, whereas GB/T 17626.4 cited by YY 9706.102 allows 5 kHz or 100 kHz; verify the applicable edition and port table.',
          )}
        </p>
        <button type="button" className="eft-text" onClick={openRule}>
          {t('查 EFT 等级与例外', 'EFT levels and exceptions')} <ArrowRight size={16} />
        </button>
      </section>
      <details className="eft-more">
        <summary>
          {t('依据范围与版本入口', 'Evidence and editions')}
          <ChevronDown size={17} />
        </summary>
        <p>
          {t(
            '已对照 IEC 61000-4-4:2012、GB/T 17626.4—2018、YY 9706.102—2021 与 IEC 60601-1-2:2014+AMD1:2020 CSV 原版核验定义、图号与布置尺寸（图号页码按 IEC 版）；图示仅作示意，医疗适用性需结合对应并列/专用标准核定。下列版本入口需联网。',
            'Definitions, figure numbers and setup dimensions verified against full IEC 61000-4-4:2012, GB/T 17626.4—2018, YY 9706.102—2021 and IEC 60601-1-2:2014+AMD1:2020 CSV originals (page numbers follow IEC). Diagrams are illustrative; confirm medical applicability against collateral and particular standards. Edition links require a connection.',
          )}
        </p>
        {links.map(([title, href]) => (
          <a key={title} href={href} rel="noreferrer" target="_blank">
            {title}
            <ExternalLink size={14} />
          </a>
        ))}
      </details>
    </>
  );
}

interface ReaderProps {
  fix?: FixProps;
  picker: ReactNode;
  part: Part;
  depth: Depth;
  select: (id: Part) => void;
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
export function EftLesson({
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
  const text = lesson(t, part);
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
  useLayoutEffect(readFromTop, [part, depth, fix?.symptom]);
  const zoom = t('聚焦', 'Focus') + ' · ' + text.name;
  const size = expanded ? t('同时看动画', 'Show animation') : t('展开阅读', 'Expand reading');
  return (
    <aside
      className="eft-reader"
      id="lab-notes"
      aria-label={fix ? t('EFT 整改思路', 'EFT troubleshooting') : t('EFT 原理解说', 'EFT principles')}
    >
      <div className="eft-top">
        <div className="eft-head">
          {picker}
          <h2 aria-live="polite">
            {fix ? (
              <>
                {t('整改思路', 'Troubleshooting')}
                <span className="fix-heading">{text.name}</span>
              </>
            ) : (
              text.name
            )}
          </h2>
          <button
            type="button"
            className="tool-button focus-part"
            disabled={!webgl}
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
            {symptoms.map((s) => (
              <button
                key={s}
                id={'fix-' + s}
                type="button"
                role="tab"
                aria-controls="eft-copy"
                aria-selected={fix.symptom === s}
                tabIndex={fix.symptom === s ? 0 : -1}
                onKeyDown={move}
                onClick={() => {
                  if (s !== fix.symptom) fix.pick(s);
                  else readFromTop();
                }}
              >
                {faultLabels(t)[s]}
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
                onClick={() => setDepth(d)}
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
        aria-labelledby={fix ? 'fix-' + fix.symptom : 'eft-' + depth}
        ref={heading}
        className="eft-copy"
      >
        {fix ? (
          <EftFix key={fix.symptom} t={t} part={part} webgl={webgl} {...fix} />
        ) : (
          <article key={part + depth}>
            {depth === 'intro' ? (
              <>
                <h3>{text.intro}</h3>
                <p>{text.story}</p>
                <figure>
                  <StoryDrawing id={part} t={t} />
                  <figcaption>{text.detail}</figcaption>
                </figure>
                {webgl && (
                  <div className="eft-watch">
                    <h4>{t('跟着动画看', 'Watch the animation')}</h4>
                    <p>{text.read}</p>
                    {part === 'ci-generator' && (
                      <p>
                        {t(
                          '橙色箭头再带你看回流。两段箭头只是分步讲解同一个回路，快慢不代表电流的实际传播速度。',
                          'The orange arrow traces return current. The arrows split a single circuit into steps for teaching. Their speed is illustrative.',
                        )}
                      </p>
                    )}
                  </div>
                )}
                <button
                  type="button"
                  className="eft-text"
                  onClick={() => {
                    setDepth('physics');
                    document.getElementById('eft-physics')?.focus({ preventScroll: true });
                  }}
                >
                  {t('深入看物理机制', 'Explore the physics')} <ArrowRight size={16} />
                </button>
              </>
            ) : depth === 'physics' ? (
              <>
                <h3>{text.physics}</h3>
                <p>{text.cause}</p>
                <Experiment t={t} id={part} />
                {part === 'ci-generator' && (
                  <p className="eft-period">
                    {t(
                      '这里的 f 是群内重复频率。动画的播放速度只控制箭头。',
                      'Here f is the repetition rate within a burst. Playback speed only controls the arrows.',
                    )}
                  </p>
                )}
                <h4>
                  {part === 'ci-generator'
                    ? t('为什么会出现尖峰？', 'What creates a spike?')
                    : t('物理关系', 'Physical relationship')}
                </h4>
                <div className="eft-equation" aria-label={text.formula}>
                  {part === 'ci-generator' ? (
                    <>
                      |u<sub>L</sub>| = L · |di/dt|
                    </>
                  ) : part === 'ci-cdn' ? (
                    <>
                      |X<sub>C</sub>| = 1/(2πfC)　X<sub>L</sub> = 2πfL
                    </>
                  ) : (
                    text.formula
                  )}
                </div>
                <p>{text.explain}</p>
                <h4>{t('模型的边界', 'Limits of the model')}</h4>
                <p>{text.beyond}</p>
                <button
                  type="button"
                  className="eft-text"
                  onClick={() => {
                    setDepth('sources');
                    document.getElementById('eft-sources')?.focus({ preventScroll: true });
                  }}
                >
                  {t('对照标准依据', 'Check the standards')} <ArrowRight size={16} />
                </button>
              </>
            ) : (
              <Sources t={t} id={part} mount={mount} openRule={openRule} />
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
              <b>{lesson(t, next).name}</b>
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
                <span className="outbound">{t('注入', 'Injection')}</span>
                <span className="returning">{t('回流', 'Return')}</span>
                <small>{tr('慢放示意 · 非实测时序或场强')}</small>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
