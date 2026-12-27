import type { EutMount } from '../labs/sceneTypes';

export const modes = [
  're',
  're-hf',
  'rs',
  'prox',
  'contact',
  'air',
  'ce',
  'ce-lan',
  'harmonics',
  'flicker',
  'cs',
  'surge',
  'dips',
  'pfmf',
  'prox-mag',
] as const;
export type Mode = (typeof modes)[number];
export type Test =
  | 're'
  | 'rs'
  | 'wireless-proximity'
  | 'esd'
  | 'ce'
  | 'harmonics'
  | 'flicker'
  | 'cs'
  | 'surge'
  | 'dips'
  | 'pfmf'
  | 'proximity-mag';
export type Text = [string, string];
export const pick = (english: boolean) => (pair: Text) => pair[english ? 1 : 0];
export type Translator = ReturnType<typeof pick>;
export type PairOf<T> = [T, T];
export const tests: Record<Mode, Test> = {
  re: 're',
  're-hf': 're',
  rs: 'rs',
  prox: 'wireless-proximity',
  contact: 'esd',
  air: 'esd',
  ce: 'ce',
  'ce-lan': 'ce',
  harmonics: 'harmonics',
  flicker: 'flicker',
  cs: 'cs',
  surge: 'surge',
  dips: 'dips',
  pfmf: 'pfmf',
  'prox-mag': 'proximity-mag',
};
export const itemMode = (id: string, initial?: string) =>
  id === 'flicker' || id === 'harmonics' ? id : initial;
export const benchMode = (id?: string | null) => (id === 'harmonics' || id === 'flicker' ? 'power' : id);
export const sections = (id: string) =>
  id === 'power' ? ['harmonics', 'flicker'] : id === 'ce' ? ['ce', 'ce-lan'] : [id];
export const isMode = (id?: string | null): id is Mode => !!id && (modes as readonly string[]).includes(id);

export const partNames = {
  eut: ['受试设备 EUT', 'Device under test'],
  antenna: ['收发天线', 'Antenna'],
  mast: ['天线塔', 'Antenna mast'],
  turntable: ['转台', 'Turntable'],
  absorbers: ['吸波材料', 'Absorbers'],
  table: ['试验桌', 'Support table'],
  'esd-gun': ['静电枪', 'ESD gun'],
  'esd-eut': ['受试设备 EUT', 'Device under test'],
  'esd-hcp': ['水平耦合板 HCP', 'Horizontal plate'],
  'esd-vcp': ['垂直耦合板 VCP', 'Vertical plate'],
  'esd-bleeder': ['泄放电缆', 'Bleed lead'],
  'esd-grp': ['接地参考平面', 'Reference plane'],
  'ce-eut': ['受试设备 EUT', 'Device under test'],
  'ce-lisn': ['人工电源网络', 'LISN'],
  'ce-wall': ['参考墙与地板', 'Reference planes'],
  'ce-receiver': ['测量接收机', 'EMI receiver'],
  'ce-source': ['交流电源', 'AC source'],
  'lan-aan': ['非对称人工网络', 'AAN / ISN'],
  'lan-eut': ['受试设备网口', 'EUT Ethernet port'],
  'lan-ae': ['辅助设备 AE', 'Link partner AE'],
  'lan-rx': ['EMI 接收机', 'EMI receiver'],
  'ci-eut': ['受试设备 EUT', 'Device under test'],
  'ci-generator': ['发生器', 'Generator'],
  'ci-cdn': ['耦合与去耦网络', 'Coupling network'],
  'ci-grp': ['接地参考平面', 'Reference plane'],
  'mag-coil': ['工频线圈', 'Power-frequency coil'],
  'mag-loop': ['近场发射环', 'Radiating loop'],
  'mag-eut': ['受试设备 EUT', 'Device under test'],
  'mag-grp': ['参考平面', 'Reference plane'],
} satisfies Record<string, Text>;
export type PartId = keyof typeof partNames;
export const abbr: Record<PartId, Text> = {
  eut: ['EUT', 'EUT'],
  antenna: ['天线', 'Antenna'],
  mast: ['天线塔', 'Mast'],
  turntable: ['转台', 'Turntable'],
  absorbers: ['吸波体', 'Lining'],
  table: ['试验桌', 'Desk'],
  'esd-gun': ['静电枪', 'Gun'],
  'esd-eut': ['EUT', 'EUT'],
  'esd-hcp': ['HCP', 'HCP'],
  'esd-vcp': ['VCP', 'VCP'],
  'esd-bleeder': ['泄放线', 'Bleed'],
  'esd-grp': ['GRP', 'GRP'],
  'ce-eut': ['EUT', 'EUT'],
  'ce-lisn': ['LISN', 'LISN'],
  'ce-wall': ['参考面', 'Plane'],
  'ce-receiver': ['接收机', 'Rx'],
  'ce-source': ['电源', 'AC'],
  'lan-aan': ['AAN', 'AAN'],
  'lan-eut': ['网口', 'EUT'],
  'lan-ae': ['对端', 'AE'],
  'lan-rx': ['接收机', 'Rx'],
  'ci-eut': ['EUT', 'EUT'],
  'ci-generator': ['发生器', 'Source'],
  'ci-cdn': ['CDN', 'CDN'],
  'ci-grp': ['GRP', 'GRP'],
  'mag-coil': ['线圈', 'Coil'],
  'mag-loop': ['发射环', 'Loop'],
  'mag-eut': ['EUT', 'EUT'],
  'mag-grp': ['GRP', 'GRP'],
};
export function partName(id: PartId, m: Mode, short = false): Text {
  if (id === 'antenna' && m === 're-hf') return short ? ['喇叭', 'Horn'] : ['喇叭天线', 'Horn antenna'];
  if (id === 'antenna')
    return short
      ? abbr.antenna
      : m === 're'
        ? ['接收天线', 'Receive antenna']
        : ['发射天线', 'Transmit antenna'];
  if (id === 'ce-receiver' && m !== 'ce')
    return short
      ? ['分析仪', 'Meter']
      : m === 'flicker'
        ? ['分析仪 · 电压', 'Voltage analyzer']
        : ['分析仪 · 电流', 'Current analyzer'];
  if (id === 'ci-cdn' && m === 'dips') return short ? ['供电段', 'Feed'] : ['供电路径示意', 'Supply path'];
  if (id === 'ci-generator' && !short)
    return m === 'dips'
      ? ['暂降发生器', 'Dip generator']
      : m === 'cs'
        ? ['射频信号源', 'RF generator']
        : ['浪涌发生器', 'Surge generator'];
  return short ? abbr[id] : partNames[id];
}

export const partOrder: Record<Mode, PartId[]> = {
  re: ['antenna', 'eut', 'mast', 'turntable', 'absorbers', 'table'],
  're-hf': ['antenna', 'eut', 'turntable', 'mast', 'absorbers', 'table'],
  rs: ['antenna', 'eut', 'turntable', 'absorbers', 'mast', 'table'],
  prox: ['antenna', 'eut', 'turntable', 'mast', 'absorbers', 'table'],
  contact: ['esd-gun', 'esd-eut', 'esd-hcp', 'esd-vcp', 'esd-bleeder', 'esd-grp'],
  air: ['esd-gun', 'esd-eut', 'esd-hcp', 'esd-vcp', 'esd-bleeder', 'esd-grp'],
  ce: ['ce-lisn', 'ce-eut', 'ce-receiver', 'ce-wall'],
  'ce-lan': ['lan-aan', 'lan-eut', 'lan-ae', 'lan-rx'],
  harmonics: ['ce-eut', 'ce-receiver', 'ce-source', 'ce-wall'],
  flicker: ['ce-source', 'ce-eut', 'ce-receiver', 'ce-wall'],
  surge: ['ci-generator', 'ci-cdn', 'ci-eut', 'ci-grp'],
  cs: ['ci-cdn', 'ci-generator', 'ci-eut', 'ci-grp'],
  dips: ['ci-eut', 'ci-generator', 'ci-cdn', 'ci-grp'],
  pfmf: ['mag-coil', 'mag-eut', 'mag-grp'],
  'prox-mag': ['mag-loop', 'mag-eut', 'mag-grp'],
};
export const partList = (m: Mode, mount: EutMount) =>
  partOrder[m].filter((id) => mount === 'tabletop' || (id !== 'table' && id !== 'esd-hcp'));
// Seconds within the original slow demonstrations, not measurement times.
export function startTime(mode: Mode, part: PartId, mount: EutMount): number {
  if (mode === 'contact') {
    const target =
      part === 'esd-hcp' ? 1 : part === 'esd-vcp' || part === 'esd-bleeder' ? (mount === 'floor' ? 1 : 2) : 0;
    return target * 4.8 + 0.7;
  }
  if (mode === 'air') return part === 'esd-eut' ? 5.5 : 0.7;
  if (mode === 'ce') return part === 'ce-receiver' || part === 'ce-wall' ? 2.65 : 0.3;
  if (mode === 'ce-lan') return part === 'lan-ae' ? 0.1 : part === 'lan-rx' ? 4.6 : 2.2;
  if (mode === 'dips') return 1.25;
  if (mode === 'surge' || mode === 'cs') return part === 'ci-grp' ? 3.04 : 0.3;
  return 0.1;
}
export interface Topic {
  title: Text; // Display name in the directory and the reader
  question: Text;
  everyday: Text;
  watch: Text;
  distinction: Text;
  rule: Text;
  limit: Text;
}
export type Concept =
  | 'balance'
  | 'correction'
  | 'paths'
  | 'terminal'
  | 'detector'
  | 'rays'
  | 'wavelength'
  | 'polar'
  | 'antenna'
  | 'loop'
  | 'cm'
  | 'emission'
  | 'spectrum'
  | 'charge'
  | 'discharge'
  | 'decay'
  | 'field'
  | 'am'
  | 'envelope'
  | 'current'
  | 'harmonic'
  | 'variation'
  | 'duration'
  | 'clamp'
  | 'energy'
  | 'dip'
  | 'hold'
  | 'induce'
  | 'axis'
  | 'magnetic'
  | 'demod'
  | 'return'
  | 'selectivity'
  | 'coupling'
  | 'impulse';
export interface Insight {
  ask: Text;
  story: Text;
  look: Text;
  why: Text;
  concept: Concept;
  boundary: Text;
}
export interface Principle {
  title: Text;
  formula: string;
  meaning: Text;
  a: Text;
  b: Text;
  first: Text;
  second: Text;
  caveat: Text;
}
export interface Clue {
  clue: Text;
  cause: Text;
  change: Text;
  check: Text;
}
export interface Issue {
  name: Text;
  question: Text;
  evidence: Text;
  pin: PartId;
  clues: PairOf<Clue>;
}
export type Cases = [Issue, Issue, Issue, Issue];
export interface Paper {
  short: Text;
  label: Text;
  url: string;
  title: Text;
  finding: Text;
  limits: Text;
}
