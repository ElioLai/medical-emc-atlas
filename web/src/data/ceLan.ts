import type { LabSceneConfig } from '../types/emc';

// Supplementary CE teaching view. Keep the previously reviewed dual-track
// records and their evidence separate. See docs/ce-lan.md for the source map.
// Note: CISPR 11:2024 Table 7 and cited clauses verified (2026-12-28). Keep
// reviewStatus 'draft' until official GB 4824—2025 and CISPR 32:2015+AMD1:2019
// are checked (CISPR 16-2-1 Fig H.1 omits ±0.08 m and AE spacing limit).
export const lanDate = '2026-12-28';
export const lanSources = {
  'GB 4824—2025': 'https://std.samr.gov.cn/gb/search/gbDetailed?id=301E0388CB72788DE06397BE0A0AE1B4',
  'CISPR 11:2024': 'https://webstore.iec.ch/en/publication/66118',
  'CISPR 32:2015 + AMD1:2019': 'https://webstore.iec.ch/en/publication/65836',
};
export const lanTerms = [
  'ce-lan', 'CE 网口', 'CE网口', '网口CE', '网口传导发射', '网口传导骚扰', '网口测试', '网线', '信号口传导发射',
  '信号端口', '信号线', '有线网络端口传导发射', '有线网络端口传导骚扰', '有线网络口', '以太网口',
  '通讯口', '通信口', '电信端口', '非对称模式', '共模电压', '共模电流', '传导骚扰', '端口传导', '阻抗稳定网络',
  '非对称人工网络', '非对称网络', '双绞线', 'RJ45', 'RJ-45', 'LAN', 'Ethernet', 'wired network port',
  'signal port', 'network cable', 'telecommunications port', 'asymmetric mode', 'common mode', 'ISN', 'AAN',
  'LCL', 'UTP', 'PoE', 'GB 4824—2025', 'GB4824-2025', 'CISPR 11:2024', 'CISPR11:2024', 'CISPR 32', 'CISPR32',
  '表 7', '表7', 'Table 7', '电源口', '交流电源端口', 'mains port',
  '3.1.34', '6.2.1.3', '6.3.1.3', '7.5.2', 'C.4.1.6.2', '150 Ω', '150Ω',
];

export type LanClass = 'A' | 'B';
// CISPR 11:2024, table 7. QP/AV, voltage in dBµV and current in dBµA.
// Read each pair independently. Rounded table entries are not a conversion rule.
const plateau = {
  A: { vQP: 87, vAV: 74, iQP: 43, iAV: 30 },
  B: { vQP: 74, vAV: 64, iQP: 30, iAV: 20 },
};
export function lanLimits(cls: LanClass, mhz: number) {
  if (!Number.isFinite(mhz) || mhz < 0.15 || mhz > 30) return null;
  const delta = mhz < 0.5 ? 10 * Math.log(0.5 / mhz) / Math.log(0.5 / 0.15) : 0;
  const base = plateau[cls];
  return { vQP: base.vQP + delta, vAV: base.vAV + delta, iQP: base.iQP + delta, iAV: base.iAV + delta };
}

export const lanEnglish: Record<string, string> = {};
function label(zh: string, en: string) {
  lanEnglish[zh] = en;
  return zh;
}
const title = label('CE 网口传导发射（150 kHz–30 MHz）', 'CE · Wired LAN (150 kHz–30 MHz)');
label('网线共模骚扰', 'LAN common mode');
label('对端通信', 'Link traffic');
label('示意布置', 'Example setup');
label('台式 · 水平参考面', 'Tabletop · horizontal plane');
label('水平参考面', 'Horizontal plane');
label('落地 · 绝缘支撑', 'Floor · insulating support');
label('落地', 'Floor');
label('绝缘支撑', 'Insulating support');
label('网口取样方式', 'LAN measurement');
label('AAN 电压法', 'AAN voltage method');
label('EUT 至 AAN 0.8 m', 'EUT to AAN 0.8 m');
label('AAN 至 AE ≥ 0.8 m', 'AAN to AE ≥ 0.8 m');
label('台面高 0.4 m', 'Table height 0.4 m');
label('绝缘支撑 0.1 m', 'Insulation 0.1 m');
const method = 'CISPR 32:2015 + AMD1:2019';
const basis = 'CISPR 11:2024';
export const lanBench: LabSceneConfig = {
  id: 'ce-power-bench',
  title,
  shortTitle: label('传导发射与电源质量', 'Conducted emissions and power quality'),
  subtitle: label('有线网络端口 · 连接示意，待核原版', 'Wired network port · illustrative connections, original pending'),
  relatedTestIds: ['ce'],
  modes: [{
    id: 'ce-lan', label: title,
    badge: label('四对非屏蔽双绞线 · AAN 电压法', 'Four unscreened pairs · AAN voltage method'),
    summary: label(
      '以接入医院局域网的监护设备为例。EUT 与辅助设备 AE 通过 AAN 通信，接收机只接 AAN 的射频测量口。图中省略供电支路，尺寸请按采用的布置核对。',
      'A monitor on the hospital LAN communicates with ancillary equipment (AE) through the AAN. The receiver connects to its RF measurement port. Supply branches are omitted. Check the dimensions for the selected arrangement.',
    ),
  }],
  dimensions: [
    {
      id: 'lan-spacing',
      label: label('EUT 与 AAN 间距 0.8 m ± 0.08 m', 'EUT to AAN spacing 0.8 m ± 0.08 m'),
      detail: label(
        'AAN 与本地辅助设备 AE 间距至少 0.8 m。间距和实际网线长度分别记录。按产品资料选线缆等级、线对数、屏蔽形式和适配器。',
        'Keep at least 0.8 m between the AAN and local AE. Record spacing and cable length separately. Select category, pair count, screening and adapters from product documentation.',
      ),
      clause: method + ' · D.2 / D2.6, D2.9',
    },
    {
      id: 'lan-reference',
      label: label('台式示例采用水平参考地平面', 'Horizontal reference plane in the tabletop example'),
      detail: label(
        '本例台面高 0.4 m，受试线在引向端接点前尽量保持距参考面 0.4 m。采用垂直参考面时另查相应布置。落地设备与地平面之间的绝缘层厚度不超过 0.15 m。',
        'Here the tabletop is 0.4 m high. Hold the cable 0.4 m from the plane as far as possible before routing it to the termination. Check the separate vertical-plane arrangement if used. Floor insulation is at most 0.15 m thick.',
      ),
      clause: method + ' · D.2.2–D.2.3 / D2.13, D2.16–D2.17',
    },
    {
      id: 'lan-feed',
      label: label('供电与取样分开', 'Supply and measurement paths'),
      detail: label(
        '若由交流电网供电，按附录 D 布置电源人工网络 AMN 和辅助设备供电，正确端接未用测量端口。网口仍由 AAN 取样，不能接到电源 LISN 的测量口。',
        'For mains operation, arrange the AMN and AE supplies per Annex D and terminate unused measurement ports correctly. Sample LAN emissions at the AAN. The mains LISN measures a separate path.',
      ),
      clause: method + ' · C.1 / D.2.1',
    },
  ],
  components: [
    {
      id: 'lan-aan', name: label('非对称人工网络（AAN / ISN）', 'Asymmetric artificial network (AAN / ISN)'),
      tag: label('网口取样', 'LAN sampling'), clause: method + ' · C.4.1.2–C.4.1.3, C.4.1.6.2',
      reviewStatus: 'draft',
      levels: {
        l1: label(
          '蓝色网线把受试设备接到 AAN 的 EUT 端，橙色网线从 AE 端接到辅助设备。绿色同轴线从 RF 测量口接到 EMI 接收机。AAN 让两端继续通信，同时取出共模骚扰。',
          'The blue cable goes to the EUT. The other data port connects to the AE. A green coaxial lead runs from the separate RF port to the EMI receiver. Data can pass while the network samples common-mode noise.',
        ),
        l2: label(
          '按线对数和线缆类别选择适用的 AAN，核对纵向转换损耗 LCL、转接件和校准数据。将网络与参考地平面可靠搭接，确认串入后链路仍能正常工作。',
          'Match the AAN to the pair count and cable category. Check longitudinal conversion loss (LCL), adapters and calibration. Bond it to the reference plane and verify that the link still works through it.',
        ),
        l3: label('共模端接以 150 Ω 为基准。', 'The reference common-mode impedance is 150 Ω.'),
      },
    },
    {
      id: 'lan-eut', name: label('受试设备的以太网口（EUT）', 'Ethernet port under test (EUT)'),
      tag: label('信号口识别', 'Port scope'), clause: basis + ' · 3.1.34, 7.5.2',
      reviewStatus: 'draft',
      levels: {
        l1: label(
          '监护仪把数据送到护士站时，网线也可能带出高频骚扰。这里测设备向外发出的共模噪声，链路能传数据仍有可能出现发射问题。',
          'As the monitor sends data to the nurses’ station, the cable may also carry RF noise out of the device. A working link can still have excessive common-mode emissions.',
        ),
        l2: label(
          '先查说明书里的联网用途、最长线缆和供电方式。用无患者的模拟业务建立链路，记录实际协商速率、流量和工作模式。切换台式或落地式检查受试线走向。',
          'Check network use, maximum cable length and power arrangements in the manual. Run representative synthetic traffic without a patient. Record negotiated speed, traffic and mode. Compare the cable route for both mounts.',
        ),
        l3: label('线对不平衡时，差模信号可能转为共模。', 'Pair imbalance can convert differential signals to common mode.'),
      },
    },
    {
      id: 'lan-ae', name: label('辅助设备（AE · 通信对端）', 'Ancillary equipment (AE · link partner)'),
      tag: label('维持通信', 'Link partner'), clause: basis + ' · 7.5.2 / ' + method + ' · B, D.2',
      reviewStatus: 'draft',
      levels: {
        l1: label(
          '右侧的通信对端模拟医院网络。它通过 AAN 与样品交换数据。即使链路灯亮，也要核对业务确实在运行。',
          'The link partner at right represents the hospital network and exchanges data with the EUT through the AAN. Check actual traffic even when the link light is on.',
        ),
        l2: label(
          '把对端接到 AE 侧。确认业务、速率和错误计数。若接入后掉线或降速，先核对适配器、接线和 AAN 能力，再依表 C.1 选择可用程序。',
          'Connect the partner to the AE side. Check traffic, speed and error counts. If the link drops or slows, check adapters, wiring and AAN capability, then consult Table C.1 for the applicable procedure.',
        ),
        l3: label('AAN 抑制来自辅助设备的共模干扰。', 'The AAN attenuates common-mode emissions from the AE.'),
      },
    },
    {
      id: 'lan-rx', name: label('EMI 接收机（网口共模电压）', 'EMI receiver (LAN common-mode voltage)'),
      tag: label('修正与读数', 'Corrected readings'), clause: basis + ' · 6.2.1, 6.3.1 / ' + method + ' · C.4.1.6.2',
      reviewStatus: 'draft',
      levels: {
        l1: label(
          '接收机沿绿色支路读取 AAN 输出。看准峰值 QP 和平均值 AV 时，要选对应的类别、频率和单位。屏幕为示意曲线。',
          'The receiver reads the AAN output through the green branch. Match quasi-peak (QP) and average (AV) readings to class, frequency and units. The screen is illustrative.',
        ),
        l2: label(
          '从 150 kHz 扫到 30 MHz。按频点计入 AAN 电压分压系数与测量通路损耗，确认接收机未重复修正。电压法与表 7 的 dBµV 列比较。',
          'Scan 150 kHz to 30 MHz. Account for the AAN voltage division factor and path losses at each frequency, checking for duplicate corrections. Compare voltage results with the dBµV columns of Table 7.',
        ),
        l3: label('修正后的端口电压与原始读数有区别。', 'Correct the reading to recover the port voltage.'),
      },
    },
  ],
};
