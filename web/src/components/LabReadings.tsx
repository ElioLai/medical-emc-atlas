import { useImperativeHandle, useState, type Ref } from 'react';
import { useLocale } from '../i18n/locale';
import type { LabTelemetry } from './labs/sceneTypes';

// Diagram keys describe only the current overlay, not additional test settings.
function diagramKey(mode: string, detail: boolean, phase?: string) {
  switch (mode) {
    case 're': return ['直达波', '地面反射'];
    case 're-hf': return ['受试设备向外辐射'];
    case 'rs': return ['天线向均匀域照射'];
    case 'prox': return ['近距离照射'];
    case 'contact':
    case 'air': return ['放电位置', detail ? '分布耦合与枪线回流' : ''];
    case 'ce': return ['电源线骚扰', detail ? '共模回流' : '', '接收机取样'];
    case 'ce-lan': return ['网线共模骚扰', '对端通信', '接收机取样'];
    case 'power': return ['交流供电'];
    case 'eft': return [phase ?? '交替耦合', detail ? '共模回流' : ''];
    case 'surge': return ['浪涌施加路径'];
    case 'dips': return [phase ?? '供电状态'];
    case 'cs': return ['射频注入', detail ? '共模回流' : ''];
    case 'pfmf': return ['磁场沿线圈轴向交替换向'];
    case 'prox-mag': return ['探头附近的局部交变磁场'];
    default: return [];
  }
}

interface ReadingsProps {
  ref: Ref<(value: LabTelemetry) => void>;
  modeId: string;
  detail: boolean;
  effects: boolean;
  onToggle: () => void;
}

// Live angles and scan heights update only this small part of the open panel.
export function LabReadings({ ref, modeId, detail, effects, onToggle }: ReadingsProps) {
  const { tr, english } = useLocale();
  const [telemetry, setTelemetry] = useState<LabTelemetry | null>(null);
  useImperativeHandle(ref, () => setTelemetry, []);
  const reading = (value: string) => english ? value.split(' · ').map(tr).join(' · ') : value;

  return (
    <>
      <div className="diagram-controls">
        <button type="button" aria-pressed={effects} onClick={onToggle}>
          {tr("场与路径")} <span className="switch" aria-hidden="true" />
        </button>
        <div className="diagram-key" role="group" aria-label={tr("场与路径图例")}>
          {effects && diagramKey(modeId, detail, telemetry?.diagramPhase).map((label, i) =>
            label && <span key={label} className={['outbound', 'returning', 'sample'][i]}>{tr(label)}</span>)}
          <small>{tr("慢放示意 · 非实测时序或场强")}</small>
        </div>
      </div>
      {telemetry && (
        <div className="canvas-hud-top" role="group" aria-label={tr("当前演示参数")}>
          <div className="hud-pill">{tr(telemetry.primaryLabel)}<strong>{reading(telemetry.primaryValue)}</strong></div>
          <div className="hud-pill">{tr(telemetry.secondaryLabel)}<strong>{reading(telemetry.secondaryValue)}</strong></div>
        </div>
      )}
    </>
  );
}
