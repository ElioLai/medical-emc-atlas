import { useImperativeHandle, useState, type Ref } from 'react';
import { ArrowRight, SkipBack } from 'lucide-react';
import { useLocale } from '../../i18n/locale';
import type { LabTelemetry } from '../labs/sceneTypes';
import { type Mode, type Text, pick, tests, type Test, type Translator } from './model';

const pairs: Partial<Record<Test, [Mode, ...Text][]>> = {
  ce: [
    ['ce', '电源口', 'Mains'],
    ['ce-lan', '网口', 'LAN'],
  ],
  re: [
    ['re', '低频', 'Lower'],
    ['re-hf', '高频', 'Upper'],
  ],
  esd: [
    ['contact', '接触', 'Contact'],
    ['air', '空气', 'Air'],
  ],
  harmonics: [
    ['harmonics', '谐波', 'Harmonics'],
    ['flicker', '闪烁', 'Flicker'],
  ],
};
function status(mode: Mode, t: Translator, h?: LabTelemetry): string {
  const p = h?.primaryValue ?? '',
    q = h?.secondaryValue ?? '';
  const a = p.split(' · ')[0],
    f = q.split(' · ')[0];
  const phase = h?.studyPhase;
  switch (mode) {
    case 're':
    case 're-hf':
    case 'rs':
      return p ? [a, f, q.slice(-1)].join(' · ') : t(['转台与极化', 'Azimuth and polarization']);
    case 'prox':
      return p ? a + ' · ' + q.split(' · ')[1] : t(['近距离照射', 'Close-range field']);
    case 'contact':
    case 'air':
      if (!p) return t(['放电目标', 'Target']);
      return p.startsWith('HCP')
        ? t(['HCP 间接', 'HCP indirect'])
        : p.includes('VCP')
          ? t(['VCP 间接', 'VCP indirect'])
          : p.includes('按键')
            ? t(['按键缝', 'Key gap'])
            : p.includes('散热')
              ? t(['散热缝', 'Vent'])
              : mode === 'air'
                ? t(['显示边框', 'Bezel'])
                : t(['直接接触', 'Direct']);
    case 'ce-lan':
      if (h?.diagramPhase === 'link') return t(['对端通信', 'Link traffic']);
      return phase === 'sample' ? t(['RF 取样', 'RF sample']) : t(['网口共模', 'CM noise']);
    case 'ce':
      return phase === 'sample'
        ? t(['取样与回流', 'Sample and return'])
        : t(['从设备到 LISN', 'Device to LISN']);
    case 'harmonics':
      return t(['电流分量', 'Current']);
    case 'flicker':
      return t(['电压变化', 'Voltage']);
    case 'surge':
    case 'cs':
      return phase === 'return'
        ? t(['参考面回流', 'Return via GRP'])
        : mode === 'cs'
          ? t(['射频耦合', 'RF coupling'])
          : t(['浪涌施加', 'Surge coupling']);
    case 'dips':
      return h?.diagramPhase === '供电暂降或中断'
        ? t(['供电暂降或中断', 'Dip or interruption'])
        : t(['正常供电', 'Normal supply']);
    case 'pfmf':
      return t(['磁场方向 · ', 'Field axis · ']) + (p[0] ?? '');
    case 'prox-mag':
      return a.split(' (')[0] || t(['发射环', 'Loop']);
  }
}
export function Track({
  ref,
  mode,
  switchTo,
  effects,
  enable,
  replay,
}: {
  replay: () => void;
  ref: Ref<(reading: LabTelemetry) => void>;
  mode: Mode;
  switchTo: (m: Mode) => void;
  effects: boolean;
  enable: () => void;
}) {
  const { english } = useLocale(),
    t = pick(english);
  const [live, setLive] = useState<LabTelemetry>();
  useImperativeHandle(ref, () => setLive, []);
  const options = pairs[mode === 'flicker' ? 'harmonics' : tests[mode]];
  const reading = status(mode, t, live);
  const again = t(['播放当前组件的相关片段', 'Replay the relevant demonstration']);
  return (
    <div className="eft-track study-track">
      {options && (
        <div className="eft-route" role="group" aria-label={t(['切换演示', 'Switch demonstration'])}>
          {options.map(([id, z, e]) => (
            <button
              type="button"
              key={id}
              aria-pressed={mode === id}
              onClick={() => {
                if (id !== mode) switchTo(id);
              }}
            >
              {t([z, e])}
            </button>
          ))}
        </div>
      )}
      {effects ? (
        <div className="eft-live" data-return={live?.studyPhase === 'return'} data-solo={!options}>
          <ArrowRight size={16} aria-hidden="true" />
          <span>{reading}</span>
          <small>{t(['慢放示意', 'Illustration'])}</small>
        </div>
      ) : (
        <button type="button" className="eft-text" onClick={enable}>
          {t(['显示场与路径', 'Show paths'])}
        </button>
      )}
      {effects && (
        <button
          type="button"
          className="tool-button eft-replay"
          onClick={replay}
          title={again}
          aria-label={again}
        >
          <SkipBack size={16} />
        </button>
      )}
    </div>
  );
}
