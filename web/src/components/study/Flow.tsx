import {
  Activity,
  AudioWaveform,
  Boxes,
  Cable,
  ChartNoAxesColumn,
  CircuitBoard,
  Cpu,
  Lightbulb,
  Monitor,
  Radio,
  RadioTower,
  ScanLine,
  Smartphone,
  Waves,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { Mode, Text, Translator, PartId } from './model';

type Step = [LucideIcon, ...Text];
const unit: Step = [Monitor, '设备', 'Device'],
  board: Step = [CircuitBoard, '输入电路', 'Input'],
  cable: Step = [Cable, '线缆', 'Cable'],
  rx: Step = [RadioTower, '接收天线', 'Antenna'];
const steps: Record<Mode, [Step, Step, Step]> = {
  re: [unit, [Waves, '直达与反射', 'Two paths'], rx],
  're-hf': [
    [Cpu, '高速电流', 'Fast edges'],
    [ScanLine, '缝隙辐射', 'Seam'],
    [RadioTower, '喇叭天线', 'Horn'],
  ],
  rs: [[RadioTower, '发射天线', 'Antenna'], [Waves, '照射区域', 'Test area'], unit],
  prox: [
    [Smartphone, '无线源', 'Radio'],
    [AudioWaveform, '调制包络', 'Envelope'],
    [CircuitBoard, '敏感输入', 'Input'],
  ],
  ce: [unit, [Boxes, '人工电源网络', 'LISN'], [ChartNoAxesColumn, '接收机', 'Receiver']],
  'ce-lan': [[Cable, '网口', 'EUT LAN'], [Boxes, 'AAN 取样', 'AAN tap'], [ChartNoAxesColumn, '接收机', 'Receiver']],
  harmonics: [
    [Activity, '电源电压', 'Voltage'],
    [CircuitBoard, '整流充电', 'Rectifier'],
    [ChartNoAxesColumn, '电流分量', 'Harmonics'],
  ],
  flicker: [
    [Cpu, '负载切换', 'Load step'],
    [Activity, '电压变化', 'Voltage'],
    [Lightbulb, '闪烁评价', 'Flicker'],
  ],
  contact: [[Zap, '接触放电', 'Contact'], [Boxes, '耦合板', 'Plate'], unit],
  air: [[Zap, '电极靠近', 'Approach'], [ScanLine, '间隙击穿', 'Spark'], board],
  cs: [[Radio, '射频源', 'RF source'], [Boxes, '耦合网络', 'CDN'], cable],
  surge: [
    [Zap, '浪涌', 'Surge'],
    [Boxes, '耦合网络', 'Network'],
    [CircuitBoard, '入口保护', 'Inlet'],
  ],
  dips: [
    [Activity, '供电下降', 'Supply dip'],
    [Boxes, '储能与切换', 'Hold-up'],
    [Monitor, '功能监测', 'Function'],
  ],
  pfmf: [
    [Waves, '交变磁场', 'AC field'],
    [Cable, '导线回路', 'Loop'],
    [Activity, '感应电压', 'Pickup'],
  ],
  'prox-mag': [[Radio, '局部激励', 'Local field'], [Cable, '附近回路', 'Loop'], board],
};
export function Flow({ mode, part, t }: { mode: Mode; part: PartId; t: Translator }) {
  const direct = mode === 'contact' && ['esd-eut', 'esd-gun', 'esd-grp'].includes(part);
  const route: Step[] = direct
    ? [
        [Zap, '静电枪', 'ESD gun'],
        [Monitor, '金属表面', 'Metal face'],
        [Cable, '放电回路', 'Return'],
      ]
    : mode === 'ce-lan' && part === 'lan-ae'
      ? [[Monitor, '辅助设备', 'Link partner'], [Boxes, 'AAN', 'AAN'], [Cable, '受试网口', 'EUT LAN']]
      : steps[mode];
  return (
    <div className="study-flow" role="img" aria-label={route.map(([, a, c]) => t([a, c])).join(' → ')}>
      {route.map(([Icon, z, e], i) => (
        <div key={i}>
          <Icon size={27} strokeWidth={1.65} />
          <b>{t([z, e])}</b>
          {i !== 2 && (
            <svg viewBox="0 0 52 12" aria-hidden="true">
              <path
                d="M1 6H49M43 1L49 6L43 11"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.6"
              />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}
