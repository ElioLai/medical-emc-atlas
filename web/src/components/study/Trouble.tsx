import { useStudyChoice } from '../../useStudyChoice';
import { useLocale } from '../../i18n/locale';
import {
  BookOpen,
  ArrowRight,
  ExternalLink,
  PlayCircle,
  ChevronDown,
  Wrench,
  ClipboardCheck,
  ScanSearch,
} from 'lucide-react';
import { reveal } from '../eft/readerTools';
import { Protocol } from '../eft/EftFix';
import { type Copy } from '../eft/lesson';
import { type Mode, type PartId, tests, pick, partName } from './model';
import { insights } from './insights';
import { issuesFor, emission } from './cases';
import { papers } from './papers';

interface Props {
  mode: Mode;
  part: PartId;
  index: number;
  webgl: boolean;
  showExample: (part: PartId) => void;
  openPhysics: (part: PartId) => void;
}

export function Trouble({ mode, part, index, webgl, showExample, openPhysics }: Props) {
  const { english } = useLocale();
  const t: Copy = (zh, en) => (english ? en : zh);
  const tr = pick(english);
  const id = mode === 'ce-lan' ? mode : tests[mode];
  const [choice, setChoice] = useStudyChoice<number>('clue.' + id + '.' + index, 0, [0, 1]);
  const sample = issuesFor(mode)[index];
  const paper = papers[mode];
  const selected = sample.clues[choice];
  const pin = sample.pin;
  const label = tr(partName(pin, mode, true));
  const steps = [
    [ScanSearch, t('可能原因', 'Possible mechanism'), tr(selected.cause)],
    [Wrench, t('先改一处', 'One change to try'), tr(selected.change)],
    [ClipboardCheck, t('复测看什么', 'What to check'), tr(selected.check)],
  ] as const;
  const watch = webgl && (
    <div className="eft-watch fix-part">
      <h4>
        {t('对照当前组件', 'Selected part')} · {tr(partName(part, mode))}
      </h4>
      <p>{tr(insights[mode][part]!.look)}</p>
    </div>
  );
  return (
    <article className="fix-case" data-issue={index}>
      <div className="fix-meta">
        <details
          className="eft-more fix-note"
          onToggle={(e) => {
            const el = e.currentTarget;
            if (el.open) reveal(el, el.querySelector('p')!);
          }}
        >
          <summary>
            <BookOpen size={15} aria-hidden="true" />
            {tr(paper.short)}
            <ChevronDown size={14} aria-hidden="true" />
          </summary>
          <div className="fix-paper">
            <h4>{tr(paper.title)}</h4>
            <p>{tr(paper.finding)}</p>
            <p>{tr(paper.limits)}</p>
            <p className="fix-context">
              {t(
                '以下为本项目的公开参考资料，点击联网查看。下方排查分支为教学推演。',
                'Online reference for this test. The troubleshooting branches below are teaching scenarios.',
              )}
            </p>
            <a href={paper.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
              {tr(paper.label)}
              <ExternalLink size={15} aria-hidden="true" />
            </a>
          </div>
        </details>
        {webgl && (
          <button type="button" className="eft-text" onClick={() => showExample(pin)}>
            <PlayCircle size={16} aria-hidden="true" />
            {t('看动画', 'Play demo')} · {label}
          </button>
        )}
      </div>
      {pin !== part && watch}
      <h3>{tr(sample.question)}</h3>
      <p>{tr(sample.evidence)}</p>
      <div className="fix-choose">
        <h4 id="fix-evidence">
          {t('对照两种线索', 'Compare findings')}
          <span>{t('仅限无患者台架', 'No patients')}</span>
        </h4>
        <div className="eft-control" role="group" aria-labelledby="fix-evidence">
          {sample.clues.map((c, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={choice === i}
              aria-controls="fix-reason"
              onClick={(event) => {
                const options = event.currentTarget.parentElement!;
                setChoice(i);
                requestAnimationFrame(() => {
                  if (options.isConnected) reveal(options, document.querySelector<HTMLElement>('.fix-step')!);
                });
              }}
            >
              {tr(c.clue)}
            </button>
          ))}
        </div>
      </div>
      <div id="fix-reason" aria-live="polite" aria-atomic="true">
        {steps.map(([Icon, title, body], index) => (
          <section key={title} className="fix-step">
            <div className="fix-step-head">
              <h4>
                <Icon size={16} aria-hidden="true" />
                {title}
              </h4>
              {index === 0 && (
                <button
                  type="button"
                  className="eft-text fix-physics"
                  onClick={() => openPhysics(pin)}
                  aria-label={t('回看 L3 物理机制', 'Open L3 physics') + ' · ' + label}
                >
                  <span>L3 · {label}</span>
                  <b>{t('L3 原理', 'L3 Theory')}</b>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              )}
            </div>
            <p>{body}</p>
          </section>
        ))}
      </div>

      <Protocol t={t} kind={emission(mode) ? 'emission' : 'immunity'} />
      <p className="fix-context">
        {t(
          '以上为待验证的排查思路。动画只演示试验过程，实际结论取决于本机记录、适用标准和试验计划。',
          'These are hypotheses to verify. The animation illustrates the setup. Base any conclusions on device records, applicable standards and the test plan.',
        )}
      </p>
      {pin === part && watch}
    </article>
  );
}
