import type { Mode, Paper } from './model';

export const papers: Record<Mode, Paper> = {
  'ce-lan': {
    short: ['网口测量依据', 'LAN reference'],
    label: ['IEC 官方目录', 'IEC catalogue'],
    title: ['CISPR 11:2024 · 有线网络端口', 'CISPR 11:2024 · Wired network ports'],
    url: 'https://webstore.iec.ch/en/publication/66118',
    finding: ['第七版引入有线网络端口的传导骚扰限值。端口定义见 3.1.34，试验场地限值见表 7。', 'The seventh edition introduces conducted disturbance limits for wired network ports. See 3.1.34 for the definition and Table 7 for test-site limits.'],
    limits: ['目录说明版本变化。具体方法需结合 CISPR 32 表 C.1 和附录 D 核对。', 'The catalogue describes the edition change. Check Table C.1 and Annex D of CISPR 32 for the method.'],
  },
  re: {
    short: ['ADI 实测', 'ADI case'],
    label: ['AN-0971 · 图 19', 'AN-0971 · Fig. 19'],
    url: 'https://www.analog.com/en/resources/app-notes/an-0971.html',
    title: ['同一类隔离电源，回流设计不同', 'Changing the high-frequency return'],
    finding: [
      'ADI 对比一块对照板和采用平面重叠结构的板。两个主要辐射峰都下降，但下降量并不完全相同。',
      'ADI compared a control board with an overlapping-plane design. Both dominant emission peaks fell, by different amounts.',
    ],
    limits: [
      '这份试验研究特定隔离电源。医疗隔离、漏电流和绝缘要求仍需独立验证，不能直接照搬跨隔离结构。',
      'This is an isolated-converter experiment. Medical isolation, leakage and insulation require separate review. Never copy a barrier change on that evidence alone.',
    ],
  },
  ce: {
    short: ['ADI 实测', 'ADI case'],
    label: ['MAX17502 · 图 8', 'MAX17502 · Fig. 8'],
    url: 'https://www.analog.com/en/resources/technical-articles/mitigating-emi-for-a-cispr-22compliant-power-solution.html',
    title: ['为什么同一块板要看两张谱？', 'Why two traces for one board?'],
    finding: [
      'ADI 对降压电源评估板分别给出准峰值和平均值的传导发射结果，便于把同一频点在两种检波器下的读数与各自限值比较。',
      'ADI presents separate quasi-peak and average results for a buck-converter board so each reading can be compared with its own limit.',
    ],
    limits: [
      '该板采用 CISPR 22 的测试背景。频谱读法可参考，限值、供电端口和医疗设备分类另查。',
      'It is a CISPR 22 example. Check the supply port, equipment class and limits for the actual medical product.',
    ],
  },
  harmonics: {
    short: ['TI 实测', 'TI case'],
    label: ['TIDUCO0A · §4.3.4 图 8–10', 'TIDUCO0A · §4.3.4 Figs. 8–10'],
    url: 'https://www.ti.com/lit/ug/tiduco0a/tiduco0a.pdf#page=15',
    title: ['负载变化后逐次看谐波', 'Checking individual orders under load'],
    finding: [
      'TI 在 PFC 参考电源的多个负载点分别画出各次谐波电流与限值。除了总畸变曲线，报告还单列了逐次对比。',
      'TI plots individual harmonic currents against limits at several loads on a power-factor-correction reference supply, separately from total distortion.',
    ],
    limits: [
      '该设计用 D 类作比较，不能由此确定医疗设备的分类。',
      'Class D is the comparison in this design. It does not classify a medical product.',
    ],
  },
  flicker: {
    short: ['实测报告', 'Lab report'],
    label: ['报告 2emc-22-689 · 第 10 页', '2emc-22-689 · p. 10'],
    url: 'https://stok-engineering.com/wp-content/uploads/2024/10/STOK-Engineering-CE-Certificate.pdf#page=10',
    title: ['一次测量里为什么有好几个数？', 'Several results in a single test'],
    finding: [
      '这份报告分别列出短期闪烁值、稳态和最大相对电压变化。长期指标另有取值说明。读报告要分清直接测量和按条件采用的值。',
      'The report lists short-term flicker, steady and maximum relative voltage changes separately. A note explains the long-term entry. Distinguish measured values from conditional assignments.',
    ],
    limits: [
      '这是特定样品的欧洲方法报告。能否简化长期测量，要另核本机适用规则。',
      'This European-method report covers a specific sample. Check whether any simplified assessment applies to your product.',
    ],
  },
  contact: {
    short: ['实测报告', 'Lab report'],
    label: ['报告 21/09-0006 · I1 第 16 页', '21/09-0006 · I1 p. 16'],
    url: 'https://esvgmbh.de/wp-content/uploads/2024/12/EMC_Test_Sep2021_emv-tpp.pdf#page=16',
    title: ['屏幕闪了，设备就重启了吗？', 'Does flicker imply a reboot?'],
    finding: [
      '一台家用设备在金属部件与耦合板相关放电记录中出现指示灯和显示屏闪动。报告将该现象记为可自行恢复的暂时变化。',
      'A household appliance showed LED and display flicker during tests including metal parts and coupling plates. The report classified the effect as temporary and self-recovering.',
    ],
    limits: [
      '观察记录没有证明主控重启。家用产品的判据不能用于医疗设备。',
      'That observation does not establish a processor reset. Household criteria do not transfer to medical products.',
    ],
  },
  air: {
    short: ['TI 实测', 'TI case'],
    label: ['TIDUAS1B · 表 7 第 14–15 页', 'TIDUAS1B · Table 7 pp. 14–15'],
    url: 'https://www.ti.com/lit/pdf/tiduas1b#page=14',
    title: ['空气与接触结果分开读', 'Separate air and contact results'],
    finding: [
      'TI 将两种收发器参考板的空气放电按正负极性、样板和等级分别记录。两种收发器的接触放电表现有差异，空气放电结果不能代替接触结果。',
      'TI lists air-discharge results for two transceiver designs by polarity, board and level. Their contact performance differed. Air results cannot replace contact testing.',
    ],
    limits: [
      '这是端口板的试验，无法推出某个医疗外壳缝隙的击穿距离。',
      'A port-board test cannot predict spark distance at a medical enclosure seam.',
    ],
  },
  rs: {
    short: ['TI 实测', 'TI case'],
    label: ['SNVAAB2 · 表 6-5 第 15 页', 'SNVAAB2 · Table 6-5 p. 15'],
    url: 'https://www.ti.com/lit/pdf/snvaab2#page=15',
    title: ['通过也要留下极化记录', 'Record polarization even on a pass'],
    finding: [
      'TI 把以太网参考板使用屏蔽线时的水平和垂直极化分行记录。在表中对应的两段频率，两种极化均记录为通过。',
      'TI lists horizontal and vertical polarization separately for the shielded-cable Ethernet board. Both polarizations passed in both reported bands.',
    ],
    limits: [
      '这里仅引用屏蔽线各行的记录方法。其功能判据和场强不能代替医疗设备试验计划。',
      'Only the shielded rows are used here. Their criterion and field levels cannot substitute for a medical test plan.',
    ],
  },
  prox: {
    short: ['医疗研究', 'Study'],
    label: ['van Lieshout 等 · 表 1', 'van Lieshout et al. · Table 1'],
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2556741/',
    title: ['不同发射方式下的重症设备', 'Critical care equipment and radio signals'],
    finding: [
      '研究者在受控条件下对重症设备施加不同的移动通信信号。部分呼吸机出现重启或通气频率变化，设备与信号组合影响了结果。',
      'Researchers exposed critical care devices to different mobile communication signals. Some ventilators restarted or changed ventilation rate. Results varied by device and signal.',
    ],
    limits: [
      '这是早期移动通信研究，不是当前表 9 的合规报告。原文距离不应当作安全距离。',
      'This historical study does not establish Table 9 compliance. Its observed distances cannot define safe separation.',
    ],
  },
  're-hf': {
    short: ['TI 实测', 'TI case'],
    label: ['SDAA168 · 第 3、8–11 页', 'SDAA168 · pp. 3, 8–11'],
    url: 'https://www.ti.com/lit/pdf/sdaa168#page=3',
    title: ['为什么另一份报告还在扫高？', 'Why did this test vary height?'],
    finding: [
      'TI 的 ISOW6441 参考板按照其 CISPR 32 方案，分别记录高低频段，改变天线极化和高度，旋转样品寻找较强读数。',
      'TI used its CISPR 32 procedure to test an ISOW6441 board in separate bands. It varied height and polarization and rotated the board to find stronger readings.',
    ],
    limits: [
      '本动画是另一种方法背景下的固定高度简图。不要把 TI 试验的天线高度当成 GB 4824 的布置依据。',
      "This scene illustrates fixed height in a different context. TI's test heights do not specify a GB 4824 setup.",
    ],
  },
  cs: {
    short: ['TI 实测', 'TI case'],
    label: ['CapTIvate · 图 103–105', 'CapTIvate · Figs. 103–105'],
    url: 'https://software-dl.ti.com/msp430/msp430_public_sw/mcu/msp430/CapTIvate_Design_Center/latest/exports/docs/users_guide/html/CapTIvate_Technology_Guide_html/markdown/ch_design_guide.html',
    title: ['同一个按键，受扰频率换一下', 'A touch key at different RF frequencies'],
    finding: [
      'TI 比较了无干扰、靠近转换频率和对准转换频率时的触控计数。受扰与转换节奏的关系会改变计数分布。',
      'TI compared touch counts with no interference and with RF near and at the conversion frequency. Their relative timing changed the count distribution.',
    ],
    limits: [
      '原文研究电容按键。其他采样系统需用自己的带宽、时钟和日志验证，不能据此跳过敏感频点。',
      'The example concerns a capacitive key. Verify other systems against their bandwidth, timing and logs. Keep susceptible frequencies in the test.',
    ],
  },
  surge: {
    short: ['TI 实测', 'TI case'],
    label: ['TIDUB12 · 表 8 第 17 页', 'TIDUB12 · Table 8 p. 17'],
    url: 'https://www.ti.com/lit/ug/tidub12/tidub12.pdf#page=17',
    title: ['为什么要把线间结果单列？', 'Why separate line-to-line results?'],
    finding: [
      'TI 的隔离电流环参考设计将正、负测试行记为 A，将线间测试行记为 B。单写「通过」会漏掉这种差别。',
      "TI's isolated current-loop reference design records A for the positive and negative rows and B for the line-to-line row. A single pass label hides that difference.",
    ],
    limits: [
      '原板是工业电流环。表中没有给出医疗电源的故障原因或合格判据。',
      "The industrial current-loop board cannot identify a medical supply's failure mechanism or its acceptance criteria.",
    ],
  },
  dips: {
    short: ['医疗研究', 'Study'],
    label: ['Railton 等 · 1993 摘要', 'Railton et al. · 1993 abstract'],
    url: 'https://pubmed.ncbi.nlm.nih.gov/8401277/',
    title: ['掉电后恢复，下一次还一样吗？', 'Does the next interruption behave the same?'],
    finding: [
      '医院设备台架研究中，带充电电池和直接依赖市电的受试设备表现不同。反复掉电曾使部分样品的熔断器动作。',
      'Hospital bench tests found different responses in rechargeable and mains-dependent devices. Repeated dropouts blew fuses in some of the tested units.',
    ],
    limits: [
      '早期研究说明需要记录累积影响，不能据此推断所有电池设备都能通过，也不能反复冲击疑似损伤的样品。',
      'This historical observation motivates checking cumulative effects. It cannot establish battery immunity. Stop testing suspected damage.',
    ],
  },
  pfmf: {
    short: ['医疗研究', 'Study'],
    label: ['Stecker 与 Patterson · 1996 摘要', 'Stecker & Patterson · 1996 abstract'],
    url: 'https://pubmed.ncbi.nlm.nih.gov/17441307/',
    title: ['同一组电极线，不同走线', 'Same electrodes, different lead arrangement'],
    finding: [
      '研究者检查诱发电位记录中的工频干扰。编织电极线后干扰减少，作者提出的解释是导线包围的磁通减小。',
      'A study of mains-frequency pickup in evoked-potential recordings found that braiding leads reduced interference. The authors proposed lower linked flux as an explanation.',
    ],
    limits: [
      '这是记录系统研究。工程样线与最终线束需另行验证，不能临时改变规定布线来取得通过结果。',
      'This was a recording-system study. Verify the final harness independently. Never rearrange a required setup just to pass.',
    ],
  },
  'prox-mag': {
    short: ['医疗研究', 'Study'],
    label: ['Seidman 与 Guag · 图 2、3', 'Seidman & Guag · Figs. 2–3'],
    url: 'https://pubmed.ncbi.nlm.nih.gov/23845013/',
    title: ['RFID 读写器和医疗设备', 'RFID readers and medical equipment'],
    finding: [
      '研究者用多个频段的 RFID 读写器测试泵等设备，分别记录不同设备的干扰现象和发生距离。结果随读写器和受试设备组合而变。',
      'Researchers exposed pumps and other devices to RFID readers across several bands, reporting interference and distances by category. Results depended on the device and reader.',
    ],
    limits: [
      '研究同时覆盖低频、高频与更高频段，不能把全部事件归因于磁场，或把研究距离当成 IEC 试验距离。',
      'The study spans several bands. Do not attribute every event to magnetic coupling or use its distances as IEC test distances.',
    ],
  },
};
