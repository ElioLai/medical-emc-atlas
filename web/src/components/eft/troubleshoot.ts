import type { Copy, Part } from './lesson';

// Engineering examples are independent of the standards registry and of test verdicts.
export const symptoms = ['reset', 'link', 'reading', 'touch'] as const;
export type Symptom = (typeof symptoms)[number];
export const examplePort = (id: Symptom) => (id === 'link' || id === 'reading' ? 'ci-clamp' : 'ci-cdn');

export function faultLabels(t: Copy) {
  return {
    reset: t('重启', 'Reset'),
    link: t('掉线', 'Link'),
    reading: t('读数跳变', 'Readout'),
    touch: t('误触', 'Touch'),
  };
}

export function relatedConcept(t: Copy, symptom: Symptom) {
  const topics: Record<Symptom, { part: Part; title: string }> = {
    reset: { part: 'ci-cdn', title: t('电源线耦合', 'Power coupling') },
    link: { part: 'ci-clamp', title: t('容性耦合', 'Clamp coupling') },
    reading: { part: 'ci-eut', title: t('共模与差模', 'Imbalance') },
    touch: { part: 'ci-generator', title: t('脉冲间隔', 'Pulse timing') },
  };
  return topics[symptom];
}

export function traceObservation(t: Copy, part: Part) {
  return {
    'ci-generator': t(
      '对齐脉冲群和故障日志的时间，记录极性。只凭先后次序还不能确定原因。',
      'Align burst times and polarity with the fault log. Timing alone cannot establish a cause.',
    ),
    'ci-cdn': t(
      '蓝线沿电源线进入设备。比较电源端口和其他适用端口的记录，别把入口当成故障点。',
      'Blue follows the power cable. Compare results for each applicable port. The entry point may differ from the vulnerable circuit.',
    ),
    'ci-clamp': t(
      '蓝线沿受扰的普通信号线进入设备。耦合夹隔着绝缘层施加干扰。患者耦合电缆另查适用要求。',
      'Blue follows the affected signal cable. The clamp couples through insulation. Patient-coupled cables need a separate applicability review.',
    ),
    'ci-eut': t(
      '动画到设备外壳为止。机内哪一环先出错，要看日志和实测记录。',
      'The illustration stops at the enclosure. Use logs and measurements to identify the first internal fault.',
    ),
    'ci-grp': t(
      '橙线示意回流。复查试验布置是否一致，不能照着箭头给设备另加接地线。',
      'Orange illustrates return current. Verify a consistent setup. Do not add a ground lead to match the arrow.',
    ),
  }[part];
}

export const papers = {
  resets: ['Microchip AN2587 · p. 10', 'https://ww1.microchip.com/downloads/en/Appnotes/00002587A.pdf#page=10'],
  flags: ['NXP / Freescale AN2764 · p. 34', 'https://www.nxp.com/docs/en/application-note/AN2764.pdf#page=34'],
  decouple: [
    'ST AN1709 · §5.1.2 · p. 24',
    'https://www.st.com/resource/en/application_note/an1709-emc-design-guide-for-stm8-stm32-and-legacy-mcus-stmicroelectronics.pdf#page=24',
  ],
  nrst: [
    'ST AN1709 · p. 17',
    'https://www.st.com/resource/en/application_note/an1709-emc-design-guide-for-stm8-stm32-and-legacy-mcus-stmicroelectronics.pdf#page=17',
  ],
  bus: ['TI TIDU387 · §6.2.1 · p. 24', 'https://www.ti.com/lit/ug/tidu387/tidu387.pdf#page=24'],
  pcb: ['TI TIDUAI4 · §9.3 · p. 19', 'https://www.ti.com/lit/pdf/TIDUAI4#page=19'],
  balanced: [
    'Analog Devices MT-070 · pp. 1–2',
    'https://www.analog.com/media/en/training-seminars/tutorials/mt-070.pdf#page=1',
  ],
  touch: [
    'TI CapTIvate · Fig. 101–102',
    'https://software-dl.ti.com/msp430/msp430_public_sw/mcu/msp430/CapTIvate_Design_Center/latest/exports/docs/users_guide/html/CapTIvate_Technology_Guide_html/markdown/ch_design_guide.html',
  ],
  criteria: ['FDA · EMC (2022) · p. 12', 'https://www.fda.gov/media/94758/download#page=12'],
  changes: ['FDA · EMC (2022) · p. 16', 'https://www.fda.gov/media/94758/download#page=16'],
} as const;
export type Paper = keyof typeof papers;
interface Clue {
  name: string;
  mechanism: string;
  change: string;
  verify: string;
}
interface CaseStudy {
  question: string;
  observe: string;
  clues: [Clue, Clue];
  note: string;
  source: string;
  papers: Paper[];
}

export function caseStudy(t: Copy, id: Symptom): CaseStudy {
  switch (id) {
    case 'reset':
      return {
        question: t('屏幕一黑，主控真的重启了吗？', 'Did the controller reboot or just the display?'),
        observe: t(
          '先对照开机计数、运行时长和复位原因。若主控一直在运行，先查显示供电和通信。',
          'Compare the boot count, uptime and reset cause. If uptime continued, check display power and communications first.',
        ),
        clues: [
          {
            name: t('欠压复位标志', 'Brownout flag'),
            mechanism: t(
              '主控看到的是供电脚与地脚之间的电压。供电下跌或局部地电位抬高，都可能触发欠压复位。',
              'The controller sees the voltage between its supply and ground pins. A supply dip or a rise in local ground can trigger a brownout.',
            ),
            change: t(
              '若故障前确有压降，先核对芯片手册。样板上保持电容值不变，只缩短主控去耦电容到供电脚和地脚的回路，减小寄生电感。',
              'If a dip precedes the fault, check the device data sheet. On a prototype, keep capacitance fixed and shorten just the local bypass loop to reduce its inductance.',
            ),
            verify: t(
              '同一工况比较引脚压降、重启次数和功能中断时长。压降减小却仍重启，回查复位源和看门狗日志。',
              'Compare pin voltage dips, reboot count and outage duration under identical conditions. If dips shrink but resets persist, revisit reset and watchdog logs.',
            ),
          },
          {
            name: t('外部复位标志', 'External reset'),
            mechanism: t(
              '复位线靠近干扰走线时，耦合尖峰可能触发复位。先核对事件先后，有些主控在欠压复位时也会主动拉低复位脚。',
              'A nearby noisy trace can couple a glitch onto the reset line. Establish the sequence first. Some controllers also pull reset low during a brownout.',
            ),
            change: t(
              '若供电正常且外部脉冲在先，先在样板上让复位线避开受扰线束。保留原有复位和电源监控功能。',
              'If power is stable and an external pulse comes first, try rerouting the reset line away from the affected harness on a prototype. Keep reset and supply supervision intact.',
            ),
            verify: t(
              '比较异常复位脉冲与启动计数，再验证正常上电、手动复位和欠压保护。仍异常时查外部监控芯片的输出。',
              'Compare reset glitches and boot counts. Check normal startup, intentional reset and brownout protection. If the issue persists, check the external supervisor output.',
            ),
          },
        ],
        note: t('复位标志能说明什么？', 'Reading a reset flag'),
        source: t(
          'Microchip 列出多种 EFT 复位原因。NXP 提醒，低压检测可能漏掉短暂的电压跌落。没有欠压标志，也不能排除供电扰动。',
          'Microchip lists several EFT reset sources. NXP cautions that a fast supply dip can escape low-voltage detection. A missing flag does not rule out a power disturbance.',
        ),
        papers: ['resets', 'flags', 'decouple', 'nrst'],
      };
    case 'link':
      return {
        question: t('通信中断后，数据能自己恢复吗？', 'Does the link recover on its own?'),
        observe: t(
          '以非患者连接的 RS-485 接口为例。对齐收发两端的帧序号、校验错误和主控运行时长，记下最后一帧和恢复后的第一帧。',
          'For a non-patient RS-485 link, align frame numbers, error counts and controller uptime at both ends. Identify the last good frame and the first one after recovery.',
        ),
        clues: [
          {
            name: t('丢帧后自恢复', 'Recovers'),
            mechanism: t(
              '一对线同时受扰时，两侧阻抗或回流路径的差异可能把共模干扰变成差模误差，接收器就可能读错位。',
              'When both wires pick up a transient, unequal impedances or return paths can turn common-mode noise into a differential error and corrupt bits.',
            ),
            change: t(
              '若错误集中在受扰端，先看保护网络离接口多远。若布置偏远，在样板上试着将它移近连接器，让脉冲电流在入口附近泄放。',
              'If errors cluster at the disturbed port, inspect its protection layout. Move the existing protection network closer to the connector on a prototype to limit how far transient current enters the board.',
            ),
            verify: t(
              '比较错帧数、最长数据间断时间和正常速率下的波形。即使自动恢复，也要检查期间有无漏报或错误指令。',
              'Compare frame errors, longest data gap and signal quality at the normal bit rate. Check for missed alarms and incorrect commands even if the link recovers.',
            ),
          },
          {
            name: t('一直不恢复', 'Stays offline'),
            mechanism: t(
              '若主控仍在运行，先看收发器使能状态和接收错误标志。若总线已有有效帧而应用仍在等待，可能是接收流程卡在半帧。',
              'If the controller is running, check transceiver enable and receive error flags. Valid bus frames with a stalled application may point to a parser waiting for a partial frame.',
            ),
            change: t(
              '先在无干扰台架回放截断帧。若能复现，单独验证超时后丢弃残帧并重新同步的逻辑，保留失联报警，防止指令重复执行。',
              'Replay a truncated frame on a quiet bench. If it reproduces the stall, test discarding the partial frame and resynchronizing after timeout. Preserve link-loss alarms and guard against duplicate command execution.',
            ),
            verify: t(
              '复查恢复时间、报警和指令执行次数，确认旧数据未冒充新值。若总线上已无有效帧，回到接口供电和收发使能排查。',
              'Check recovery time, alarms and command counts. Ensure stale data never appears current. If bus traffic itself stops, return to transceiver power and enable signals.',
            ),
          },
        ],
        note: t('实测案例 · TI 的 RS-485 板', 'Bench case · TI RS-485'),
        source: t(
          'TI 用耦合夹给两节点间的线缆施加脉冲群。接收端出现数据错误，有时需复位才能恢复。报告采用的 C 类判据不能直接用于医疗设备。另一个 TI 设计给出接口保护布局建议。',
          'TI applied bursts through a clamp to the cable between two nodes. The receiver showed data errors and sometimes needed a reset. Its Class C assessment cannot be transferred to medical devices. A separate TI design discusses protection layout.',
        ),
        papers: ['bus', 'pcb'],
      };
    case 'reading':
      return {
        question: t('数值突然跳高，最早在哪一步出现？', 'Where does the spike first appear?'),
        observe: t(
          '用稳定的非患者模拟信号作对照。按同一时间轴比较采样原码、处理后的数值、屏幕和报警记录。',
          'Use a stable, simulated non-patient input. Align raw samples, processed values, display updates and alarm logs on one timeline.',
        ),
        clues: [
          {
            name: t('原始采样已跳', 'Raw spike'),
            mechanism: t(
              '若差分输入两侧的滤波时间常数不匹配，同一脉冲在两端衰减不同。放大器可能把这部分差值当成测量信号。',
              'Mismatched time constants on a differential input attenuate the same transient differently. The amplifier can interpret the remaining difference as a real signal.',
            ),
            change: t(
              '若只有这一通道异常，先核对两侧电阻、电容及信号源阻抗。在样板上只改善两侧的匹配，保持原设计带宽目标。',
              'For a single affected channel, compare input resistors, capacitors and source impedances. Improve just the matching on a prototype, keeping the original bandwidth target.',
            ),
            verify: t(
              '比较最大偏差和恢复时间，再用已知变化量核对精度、响应和报警延迟。若多通道同步跳变，转查共用参考电压和供电。',
              'Compare peak error and recovery time. Apply a known change to check accuracy, response and alarm delay. If many channels jump together, examine shared reference and supply rails.',
            ),
          },
          {
            name: t('仅显示异常', 'Display only'),
            mechanism: t(
              '若原码和处理结果都稳定，先查送显帧的序号和时间戳。屏幕可能短暂使用了旧帧，或拼接了两次更新的数据。',
              'If raw and processed data stay stable, inspect display frame counters and timestamps. A stale frame or a partial update could reach the screen.',
            ),
            change: t(
              '在台架回放丢帧或乱序记录。若出现相同跳值，先验证只提交完整且时序有效的帧，过期数据应明确标为无效。',
              'Replay dropped or out-of-order frames on the bench. If the spike recurs, test committing only complete, timely frames and marking stale data as invalid.',
            ),
            verify: t(
              '比较采样到显示的延迟，核对失效提示和报警是否及时。不能用冻结画面或加重平滑掩盖异常。',
              'Measure sample-to-display latency and check invalid-data indications and alarms. Avoid hiding errors by freezing or heavily smoothing the display.',
            ),
          },
        ],
        note: t('机理参考 · 差分输入为什么会出错', 'Mechanism · Input imbalance'),
        source: t(
          'ADI 用仪表放大器解释了滤波失配如何把共模干扰变成差模误差。原文讨论射频干扰，这里借用机理提出待验证的假设。',
          'ADI explains how filter mismatch converts common-mode pickup into a differential error at an instrumentation amplifier. Its RFI example supplies a hypothesis for EFT testing, not EFT test results.',
        ),
        papers: ['balanced'],
      };
    case 'touch':
      return {
        question: t('没有人碰屏幕，按键为什么会动作？', 'Why did an untouched key activate?'),
        observe: t(
          '以电容按键为例。对齐原始计数、基线、判键日志和实际输出。先分清是图标闪了一下，还是设备真的执行了操作。',
          'For a capacitive key, align raw counts, baseline, key decisions and actual output. Distinguish a flickering icon from an executed command.',
        ),
        clues: [
          {
            name: t('单键孤立尖峰', 'One spike'),
            mechanism: t(
              '一次采样恰好撞上脉冲群，计数可能突然越过触发线。过强的平滑还可能让孤立尖峰影响后续几次判断。',
              'One sample overlapping a burst may cross the detection threshold. Heavy smoothing can spread the effect into later decisions.',
            ),
            change: t(
              '先查该键走线和供电。若记录只见孤立尖峰，在离线回放中单独比较连续采样确认逻辑，保持触发阈值不变。',
              'Check electrode routing and power. For isolated spikes, compare consecutive-sample confirmation in offline replay, keeping the threshold fixed.',
            ),
            verify: t(
              '既统计无人触碰时的误动作，也用真实短按和长按检查漏触及响应时间。涉及安全操作时尤其要复核延迟。',
              'Count unintended actions without touch. Check missed short and long presses and measure response time, especially for safety-related controls.',
            ),
          },
          {
            name: t('多键同时偏移', 'Many keys'),
            mechanism: t(
              '多个电极一起偏移时，先看共用电源或参考电位是否同步变化。逐个抬高按键阈值可能造成正常操作失灵。',
              'If several electrodes shift together, look for a simultaneous change in the shared supply or reference. Raising individual thresholds could make valid presses fail.',
            ),
            change: t(
              '若共用电源的波动在先，在样板上只缩短触控芯片的本地去耦回路。若供电稳定，转查公共排线与干扰源的相对位置。',
              'If shared supply noise comes first, shorten just the touch controller’s local bypass loop on a prototype. With stable power, inspect how the common flex cable runs near noise sources.',
            ),
            verify: t(
              '比较多键同步偏移量与真实执行次数，复查各键灵敏度和上电校准。若计数稳定仍有动作，查事件分发与指令日志。',
              'Compare correlated shifts and actual command counts. Check sensitivity and startup calibration. If counts stay stable but actions occur, inspect event handling and command logs.',
            ),
          },
        ],
        note: t('实测案例 · TI 的电容按键', 'Bench case · TI touch key'),
        source: t(
          'TI 展示了自电容按键在 EFT 下的采样记录。它还演示了某种平滑滤波如何把单次尖峰拖长，说明需要同时比较滤波前后和最终判键结果。',
          'TI shows self-capacitance key samples under EFT and how one filter can prolong a spike. Compare raw data, filtered data and key decisions together.',
        ),
        papers: ['touch', 'decouple'],
      };
  }
}
