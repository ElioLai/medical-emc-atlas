import type { Cases } from './model';

// These hypotheses belong to the wired-port demonstration only. They do
// not change the CE test identity or the evidence for mains measurements.
export const lanCases: Cases = [
  {
    name: ['接入掉线', 'Link lost'],
    question: ['直连能通信，接入 AAN 就掉线，先查哪里？', 'Why does the link fail only through the AAN?'],
    evidence: ['在无患者台架记录直连与串入后的链路速率、供电状态和错误计数。先确认测量配置允许设备正常工作。', 'On a patient-free bench, log speed, power state and errors with and without the AAN. Establish normal operation in the measurement setup.'],
    pin: 'lan-aan',
    clues: [
      {
        clue: ['只能降速连接', 'Lower speed'],
        cause: ['适配器未接通全部所需线对，或 AAN 与当前速率、线缆类别不匹配。', 'An adapter may omit required pairs or the AAN may be incompatible with the speed or category.'],
        change: ['保持对端和业务不变，只替换为已核对线序、线对数和带宽的测量组件。', 'Keep traffic and partner fixed. Replace only the measurement assembly with one checked for pinout, pair count and bandwidth.'],
        check: ['重查协商速率、双向业务和错误计数。若仍不能正常工作，依表 C.1 核对替代程序。', 'Recheck negotiated speed, two-way traffic and errors. If operation remains impaired, review alternative procedures in Table C.1.'],
      },
      {
        clue: ['PoE 设备重启', 'PoE resets'],
        cause: ['串入的网络或适配器可能不支持实际供电方式，供电协商或负载能力受到影响。', 'The inserted network or adapter may disrupt the required PoE negotiation or power delivery.'],
        change: ['断电后核对受电设备、供电设备和测量网络额定条件，按厂家说明恢复兼容的供电路径。', 'With power removed, check ratings of the powered device, power source and measurement network. Restore a compatible path per manufacturer instructions.'],
        check: ['重新记录供电协商、负载变化与重启日志。保持预期供电配置后再复测发射。', 'Log negotiation, load changes and resets again. Retest emissions with the intended power configuration restored.'],
      },
    ],
  },
  {
    name: ['换线变高', 'Cable shift'],
    question: ['换了一条网线，频谱为什么跟着变？', 'Why did a cable swap change the spectrum?'],
    evidence: ['在相同速率和业务下，保存线缆标识、屏蔽类型、长度、走向照片与对应峰值。每轮只换一个变量。', 'At constant speed and load, save cable identification, screening, length, routing photos and peaks. Change one variable per run.'],
    pin: 'lan-eut',
    clues: [
      {
        clue: ['同规格也有差异', 'Same category'],
        cause: ['线对或接头平衡性不同，部分差模能量可能转成共模骚扰。', 'Pair or connector imbalance can convert some differential energy into common-mode noise.'],
        change: ['保留走线和 AAN，换回基准线，再换同规格已核验的线。检查端接处的绞距与接头。', 'Keep routing and AAN fixed. Restore the baseline cable and then substitute a checked equivalent. Inspect twist and connector termination.'],
        check: ['做原线、替换线、原线三轮复现。对比同频点 QP 与 AV，同时记录链路状态。', 'Repeat with the original, replacement and original again. Compare QP and AV at matching frequencies and log link state.'],
      },
      {
        clue: ['变更了屏蔽', 'Screen changed'],
        cause: ['屏蔽层的连接改变共模回路，原非屏蔽线的测量附件也可能不再适用。', 'Screen termination changes the common-mode path. The original unscreened-pair accessories may no longer apply.'],
        change: ['按说明书恢复预期屏蔽形式，依表 C.1 核对方法与附件。不要擅自断开保护接地。', 'Restore the specified screening and check the method and accessories against Table C.1. Keep protective earth intact.'],
        check: ['记录屏蔽连接、测量程序和适用量。方法不同的两轮数据分别报告。', 'Record screen connections, procedure and applicable quantities. Report results from different methods separately.'],
      },
    ],
  },
  {
    name: ['对端影响', 'Partner'],
    question: ['换了交换机，一个峰就消失，能归因于主机吗？', 'A peak disappears with a new switch. Where did it originate?'],
    evidence: ['先比对两次的供电、协商速率、业务日志和对端噪声背景。不同对端也可能让样品切换工作模式。', 'Compare power, negotiated speed, traffic logs and background noise. A new partner may change the EUT operating mode.'],
    pin: 'lan-ae',
    clues: [
      {
        clue: ['速率或流量变了', 'Traffic changed'],
        cause: ['链路状态改变，发送节奏和主机负载跟着变化。', 'Link state can change transmit patterns and host load.'],
        change: ['用可复现的模拟业务恢复相同速率与负载，保留原对端和候选对端的配置。', 'Use repeatable synthetic traffic at matching speeds and loads. Save both partner configurations.'],
        check: ['交叉复测两台对端。只有在工作状态可比时，才分析峰值变化。', 'Repeat with both partners. Interpret peak changes once operating conditions are comparable.'],
      },
      {
        clue: ['业务一致仍有峰', 'Same traffic'],
        cause: ['对端共模骚扰可能经过隔离不充分的附件或邻近供电线进入测量路径。', 'Partner noise may couple through insufficient isolation or nearby power leads.'],
        change: ['核查 AAN 方向与搭接，依试验计划单独检查辅助设备背景，保持端接和线束布置可比。', 'Check AAN orientation and bonding. Characterize the AE background per plan with comparable terminations and routing.'],
        check: ['恢复整机通信并复测。背景结果用于排查来源，不能直接从正式读数中扣减。', 'Restore full communication and repeat. Use background results for diagnosis and avoid subtracting them directly from reported readings.'],
      },
    ],
  },
  {
    name: ['读数偏高', 'High level'],
    question: ['两份报告在同一频点差了一截，先查哪一列？', 'Why do reports disagree at the same frequency?'],
    evidence: ['找出原始接收机记录、校准文件和报告导出设置。先对齐频率、测量量、检波器和类别。', 'Collect raw receiver data, calibration files and export settings. Match frequency, quantity, detector and class first.'],
    pin: 'lan-rx',
    clues: [
      {
        clue: ['相差一个修正量', 'Factor offset'],
        cause: ['仪器内置了分压系数，导出软件可能又加了一遍。', 'The receiver and report software may have applied the same division factor.'],
        change: ['从原始数据重建一条修正链，逐项列出 AAN 分压系数、线损及已启用的仪器修正。', 'Reconstruct one correction chain from raw data. List AAN division factor, cable loss and enabled receiver corrections.'],
        check: ['独立核算多个频点后用同一配置复测，核对修正值的符号和次数。', 'Recalculate several points independently. Repeat with the same setup and verify correction signs and counts.'],
      },
      {
        clue: ['只在低频有差异', 'Low band only'],
        cause: ['软件可能误选了电源口模板，或按频率等距而非对数频率插值。', 'The software may use a mains template or interpolate on a linear frequency axis.'],
        change: ['选择网口、设备类别、检波器和单位。用表 7 的两个低频端点与中间一个频点检查模板。', 'Select LAN, class, detector and unit. Check the template at both low-band endpoints and one interior frequency against Table 7.'],
        check: ['确认 0.5 MHz 两侧连续，再以相同测量程序复读关键频点。', 'Confirm continuity at 0.5 MHz and remeasure critical points with the same procedure.'],
      },
    ],
  },
];
