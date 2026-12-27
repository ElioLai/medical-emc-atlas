import { sections, isMode, pick } from './study/model';
import {topics} from './study/topics';
import { BookOpen, ChevronDown, Folder } from 'lucide-react';
import { LAB_SCENES } from '../data/registry';
import { useLocale } from '../i18n/locale';

interface TestDirectoryProps {
  activeScene: string;
  activeMode: string;
  onSelectScene: (scene: string, mode: string) => void;
}

export function TestDirectory({ activeScene, activeMode, onSelectScene }: TestDirectoryProps) {
  const { tr, english } = useLocale();
  const shortLabels: Record<string, string> = {
    're': tr('RE 低频 30M–1G'),
    're-hf': tr('RE 高频 1–6G 喇叭'),
    'rs': tr('RS 辐射抗扰'),
    'prox': english ? 'RF proximity' : '无线近场抗扰',
    'ce': english ? 'CE · AC mains' : 'CE 电源口传导发射',
    'ce-lan': english ? 'CE · Wired LAN' : 'CE 网口传导发射',
    'harmonics': english?'Harmonics':'谐波电流',
    'flicker': english?'Voltage flicker':'电压波动与闪烁',
    'eft': tr('EFT 脉冲群'),
    'surge': tr('Surge 浪涌'),
    'cs': tr('CS 传导抗扰'),
    'dips': tr('Dips 电压暂降'),
    'pfmf': tr('PFMF 工频磁场'),
    'prox-mag': tr('Ed4.1 近场磁场'),
    contact: english ? 'ESD contact' : 'ESD 接触放电',
    air: english ? 'ESD air' : 'ESD 空气放电',
  };

  return (
    <div id="lab-tests" role="group" aria-label={tr("全部 EMC 测试项目一键直达")}>
      {LAB_SCENES.map(scene => (
        <details className="test-group" key={scene.id} open>
          <summary title={tr(scene.shortTitle)}>
            <ChevronDown size={14} aria-hidden="true" />
            <Folder size={16} aria-hidden="true" />
            <span>{tr(scene.shortTitle).split(/[（(]/)[0].trim()}</span>
          </summary>
          <div className="test-options">
            {scene.modes.flatMap(m=>sections(m.id).map(id=>({...m,id}))).map(mode => {
              const selected = activeMode === mode.id && activeScene === scene.id;
              return (
                <button type="button" key={mode.id} id={`lab-mode-${mode.id}`}
                  title={isMode(mode.id)?pick(english)(topics[mode.id].title):tr(mode.label)} aria-pressed={selected}
                  className={`quick-test-pill ${selected ? 'active' : ''}`}
                  onClick={() => onSelectScene(scene.id, mode.id)}>
                  {shortLabels[mode.id] ?? tr(mode.label)}
                </button>
              );
            })}
          </div>
        </details>
      ))}
      <details className="lab-intro">
        <summary><BookOpen size={15} aria-hidden="true" /> {tr("实验室导览")}</summary>
        <p className="section-desc">
          {tr("完整涵盖辐射低频/1–6 GHz 喇叭高频、辐射抗扰度、无线近场、静电放电、传导发射/谐波闪烁、脉冲群/浪涌/传导抗扰/电压暂降及工频/近场磁场。支持一键切换")}{' '}
          <strong>{tr("台式 ↔ 落地式")}</strong> {tr("布置与")} <strong>L1 → L2 → L3</strong> {tr("分层教学。")}
        </p>
        <p className="section-desc">{tr("拖动旋转 · 双指或滚轮缩放 · 点选设备")}</p>
      </details>
    </div>
  );
}
