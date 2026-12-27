import { reveal } from './readerTools';
import { useStudyChoice } from '../../useStudyChoice';
import {
  ChevronDown,
  ExternalLink,
  ArrowRight,
  PlayCircle,
  BookOpen,
  ScanSearch,
  Wrench,
  ClipboardCheck,
} from 'lucide-react';
import {
  caseStudy,
  relatedConcept,
  examplePort,
  papers,
  traceObservation,
  type Paper,
  type Symptom,
} from './troubleshoot';
import type { Part, Copy } from './lesson';

export interface FixProps {
  symptom: Symptom;
  pick: (id: Symptom) => void;
  showExample: () => void;
  openPhysics: (part: Part) => void;
}

function References({ list }: { list: Paper[] }) {
  return list.map((key) => {
    const [label, url] = papers[key];
    return (
      <a key={key} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" href={url}>
        {label}
        <ExternalLink size={15} aria-hidden="true" />
      </a>
    );
  });
}

export function Protocol({ t, kind = 'eft' }: { t: Copy; kind?: 'eft' | 'immunity' | 'emission' }) {
  return (
    <details
      className="eft-more fix-check"
      onToggle={(e) => {
        const el = e.currentTarget;
        if (el.open) reveal(el, el.querySelector('p')!);
      }}
    >
      <summary>
        {t('医疗设备怎样复测？', 'Retesting a medical device')}
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      {kind === 'emission' ? (
        <>
          <h4>{t('先对照测量条件', 'Check measurement conditions')}</h4>
          <p>
            {t(
              '由合格人员在无患者台架上复现。先确认分类、工况、限值和测量量。发射要记录频段、检波器和布置。谐波和闪烁要记录电源条件、负载周期与观察时间。',
              'Have qualified staff reproduce the condition on a patient-free bench. Check classification, operating mode, limit and quantity. Record frequency, detector and setup for RF emissions. For harmonics and flicker record supply conditions, duty cycle and observation time.',
            )}
          </p>
          <h4>{t('记录单项改动前后', 'Compare one change at a time')}</h4>
          <p>
            {t(
              '固定设备与软件版本、线缆和附件，保存原始记录。对照改动前、单项改动后、还原后的结果，核实重复性及测量不确定度。诊断性预扫不能替代正式复测。',
              'Keep hardware, firmware, leads and accessories fixed. Save the baseline, compare one change and a rollback, then review repeatability and measurement uncertainty. A diagnostic scan cannot replace a formal retest.',
            )}
          </p>
        </>
      ) : (
        <>
          <h4>{t('先写下合格判据', 'Set criteria first')}</h4>
          <p>
            {t(
              '按适用标准、风险分析和试验计划，逐项写明基本安全、基本性能及其监测方法。事先规定允许偏差和恢复条件。能重启或能自恢复，都不能单独证明合格。',
              'Use the applicable standards, risk analysis and test plan. Specify how to monitor basic safety and essential performance, including limits and recovery criteria. Restart or self-recovery alone cannot establish a pass.',
            )}
          </p>
          <h4>{t('先复现，再做单项对照', 'Reproduce, then compare')}</h4>
          <p>
            {kind === 'immunity'
              ? t(
                  '由合格人员在无患者台架上保存基线，固定版本、负载、工作模式和布置。记录施扰条件、监测通道与异常时间，比较原样、单项改动和还原结果。出现损伤或危险迹象时立即停试。',
                  'Record a patient-free baseline with qualified staff. Keep versions, load, operating mode and setup fixed. Log the stimulus, monitored channels and event times. Compare baseline, a single change and rollback. Stop for any sign of damage or hazard.',
                )
              : t(
                  '由合格人员在无患者台架上保存原始记录。固定软硬件版本、负载、工况、线缆和布置，记录端口、耦合方式、等级、频率、极性和持续时间。原样、单项改动、还原后分别比较。',
                  'Qualified staff should capture a baseline without patients. Keep versions, load, operating mode, cables and setup controlled. Record port, coupling, level, repetition rate, polarity and duration. Compare baseline, one change and a rollback.',
                )}
          </p>
        </>
      )}
      <h4>{t('用最终配置复核风险', 'Verify the final configuration')}</h4>
      <p>
        {kind !== 'eft'
          ? t(
              '保留保护接地、隔离、报警等安全措施。复核漏电流、绝缘、温升、基本安全和基本性能。按试验计划覆盖适用条件，记录最终配置并回归受影响项目。',
              'Maintain protective earth, isolation and alarms. Review leakage, insulation, temperature rise, basic safety and essential performance. Cover applicable conditions per plan, record the final configuration and repeat affected tests.',
            )
          : t(
              '不绕过保护接地、隔离或报警。记录改动前后结果，评估漏电流、绝缘、软件时序和其他功能的风险。按计划覆盖适用端口、极性与工况，并确定受影响项目的回归范围。',
              'Preserve protective earth, isolation and alarms. Document before and after results. Review leakage, insulation, software timing and other functions. Cover applicable ports, polarities and modes per plan and define regression scope.',
            )}
      </p>
      <p className="fix-context">
        {t(
          '以下是美国 FDA 指南中的判据与变更记录建议。国内项目按适用标准及试验计划执行。',
          'US FDA guidance on criteria and modifications. Follow the standards and test plan applicable to your market.',
        )}
      </p>
      <References list={['criteria', 'changes']} />
    </details>
  );
}

export function EftFix({
  t,
  part,
  webgl,
  symptom,
  showExample,
  openPhysics,
}: FixProps & { t: Copy; part: Part; webgl: boolean }) {
  // This component is keyed by symptom. Keep a separate choice per case in this tab only.
  const [choice, setChoice] = useStudyChoice<number>('eft-clue.' + symptom, 0, [0, 1]);
  const concept = relatedConcept(t, symptom);
  const sample = caseStudy(t, symptom);
  const selected = sample.clues[choice];
  const power = examplePort(symptom) === 'ci-cdn';
  const steps = [
    [ScanSearch, t('可能原因', 'Possible mechanism'), selected.mechanism],
    [Wrench, t('先改一处', 'One change to try'), selected.change],
    [ClipboardCheck, t('复测看什么', 'What to check'), selected.verify],
  ] as const;
  return (
    <article className="fix-case">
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
            {symptom === 'link' || symptom === 'touch'
              ? t('TI 实测案例', 'TI case')
              : symptom === 'reset'
                ? t('厂商资料', 'App notes')
                : t('ADI 机理', 'ADI note')}
            <ChevronDown size={14} aria-hidden="true" />
          </summary>
          <div className="fix-paper">
            <h4>{sample.note}</h4>
            <p>{sample.source}</p>
            <p className="fix-context">
              {t('以下为公开资料，点击联网查看原文。', 'Online sources open in a new tab.')}
            </p>
            <References list={sample.papers} />
          </div>
        </details>
        {webgl && (
          <button type="button" className="eft-text" onClick={showExample}>
            <PlayCircle size={16} aria-hidden="true" />
            {power ? t('看电源线示例', 'Power demo') : t('看信号线示例', 'Signal demo')}
          </button>
        )}
      </div>
      {webgl && part !== examplePort(symptom) && (
        <div className="eft-watch fix-part">
          <h4>{t('对照当前组件', 'Selected part')}</h4>
          <p>{traceObservation(t, part)}</p>
        </div>
      )}
      <h3>{sample.question}</h3>
      <p>{sample.observe}</p>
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
              {c.name}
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
                  onClick={() => openPhysics(concept.part)}
                  aria-label={t('回看 L3 物理机制', 'Open L3 physics') + ' · ' + concept.title}
                >
                  <span>L3 · {concept.title}</span>
                  <b>{t('L3 原理', 'L3 Theory')}</b>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              )}
            </div>
            <p>{body}</p>
          </section>
        ))}
      </div>
      <Protocol t={t} />
      <p className="fix-context">
        {t(
          '这些思路需要本机记录验证。实际判定以适用标准和试验计划为准。',
          'Verify hypotheses on the actual device. Use the applicable standards and test plan for a verdict.',
        )}
      </p>
      {part === examplePort(symptom) && (
        <div className="eft-watch">
          <h4>{t('对照当前组件', 'Selected part')}</h4>
          <p>{traceObservation(t, part)}</p>
        </div>
      )}
    </article>
  );
}
