import type { Mode, Topic } from './model';

export const topics: Record<Mode, Topic> = {
  re: {
    title: ['RE 辐射发射', 'RE · Radiated emissions'],
    question: ['同一台设备，天线升高后为什么读数会变？', 'Why does the reading change as the antenna rises?'],
    everyday: [
      '站在空房间里挪动一步，有些音调会忽然变响。监护仪里的开关电流也会产生电磁波。天线既能收到直达波，也能收到经地面反射的波。',
      'Move a step in an empty room and some notes get louder. Switching currents in a monitor also launch waves. The antenna receives a direct wave and one reflected by the floor.',
    ],
    watch: [
      '盯住接收天线。转台改变设备朝向，天线塔改变接收高度。对比两条路径的长度，再切换水平和垂直极化。',
      'Watch the receive antenna. The turntable changes the bearing as the mast changes height. Compare the two paths and switch between horizontal and vertical polarization.',
    ],
    distinction: [
      '扫高是为了寻找较强的组合。动画不计算真实场强，最低的读数也不能代表整机。',
      'The scan searches for stronger combinations. The scene computes no field strength. A minimum cannot represent the whole device.',
    ],
    rule: [
      '先分组、分类，再确定场地、距离、频段和检波方式。当前低频场景演示复合天线扫高，查表时同时看设备工作模式和适用限值。',
      'Establish the group and class, then identify site, distance, frequency range and detector. This lower-band scene illustrates a height scan. Check the operating mode and applicable limit.',
    ],
    limit: [
      '不要把低频扫高直接搬到高频喇叭示例。设备能否用于家庭环境还要核对分类与说明书的限制。',
      'The horn example uses a different search. Check classification and labeling before assuming suitability for home use.',
    ],
  },
  're-hf': {
    title: ['RE 高频发射', 'RE · Upper band'],
    question: ['为什么换成喇叭天线，还要转动设备？', 'Why rotate the device when using a horn?'],
    everyday: [
      '拿着手电筒从不同方向照百叶窗，亮缝会变。频率升高后，同一条接缝相对波长可能变得很长，辐射方向也更有选择性。',
      'Shine a flashlight on a louver from different angles. The bright gaps shift. At higher frequencies a seam can be long relative to the wavelength and radiation more directional.',
    ],
    watch: [
      '看地面吸波体和固定高度的喇叭。切换极化，观察转台怎样把设备各面依次带到天线前。',
      'Note the floor absorbers and the fixed-height horn. Change polarization and follow the faces as they rotate into view.',
    ],
    distinction: [
      '这里省略了低频的镜面反射线。吸波材料能减少反射，不能保证整个空间完全无反射。',
      'The lower-band reflected ray is omitted. Absorbers reduce reflections but do not eliminate every echo.',
    ],
    rule: [
      '这是项目中 GB 4824—2025 的高频布置示例。先核对组别、类别、适用最高测量频率和场地条件，再决定本机是否进入这一段。',
      "This is the project's upper-band illustration for GB 4824—2025. Establish group, class, upper measurement frequency and site conditions before applying it.",
    ],
    limit: [
      '表 1 提供医疗设备发射要求的入口。不能从旧版项目条目推导所有产品都要测到 6 GHz，也不能将固定高度当作所有产品的统一规定。',
      'Table 1 is the entry point for medical emissions. The legacy entry does not justify a universal 6 GHz endpoint or a single measurement height.',
    ],
  },
  ce: {
    title: ['CE 电源口传导发射', 'CE · AC mains'],
    question: ['设备在用电，为什么噪声会往回走？', 'If power flows in, why does noise travel out?'],
    everyday: [
      '水泵从管道取水，阀门开合却会让管道振动。开关电源从电网取能时，快速变化的电流也能沿电源线把高频扰动带出设备。',
      'A pump draws water in, yet switching its valve can shake the pipe upstream. A converter draws energy while sending high-frequency disturbances back along its input cable.',
    ],
    watch: [
      '从主机沿蓝线找到 LISN，再沿取样支路看接收机。橙色只画一种经参考面闭合的共模回路。',
      'Follow blue from the device to the LISN, then trace the sampling branch to the receiver. Orange shows one possible common-mode return via the reference plane.',
    ],
    distinction: [
      '接收机读的是测量端口的骚扰电压。单条频谱不能直接判定共模和差模各占多少。',
      'The receiver measures disturbance voltage at its port. One trace cannot separate common and differential contributions.',
    ],
    rule: [
      '先核对交流供电方式、设备组别和类别。对适用的电源端子分别记录线别、频率、检波器及相应限值，区分预扫与最终测量。',
      'Check the AC supply arrangement, group and class. Record conductor, frequency, detector and limit at each applicable terminal. Distinguish prescan from final measurement.',
    ],
    limit: [
      '内部电池运行和接适配器运行要分开评估。模拟手仅展示局部关系，不能用它确认患者端、手持区或接线方式。',
      'Assess battery operation and operation with an adapter separately. The hand diagram cannot confirm patient connections, grip area or wiring.',
    ],
  },
  'ce-lan': {
    title: ['CE 网口传导发射', 'CE · Wired LAN'],
    question: ['网口能正常传数据，为什么还要测发射？', 'Why measure emissions on a working Ethernet link?'],
    everyday: [
      '监护仪和护士站可以正常交换数据，网线上仍可能有相对参考地的共模骚扰。',
      'A monitor can exchange data with a nurses’ station while its cable carries common-mode noise relative to the reference plane.',
    ],
    watch: [
      '先看对端维持通信，再看蓝线上的共模骚扰和绿色支路的射频取样。分段慢放只是为了看清接线，实测时链路保持工作。',
      'Follow the link partner, common-mode path in blue and RF sample in green. These steps are separated for clarity. Traffic continues during measurement.',
    ],
    distinction: [
      '本例是四对非屏蔽双绞线的 AAN 电压法。绿色线只传递测量信号。供电支路省略，图示仅供学习。',
      'This example uses the AAN voltage method for four unscreened pairs. Green carries the RF sample. Power branches are omitted in this teaching view.',
    ],
    rule: [
      'GB 4824—2025 等同采用 CISPR 11:2024。试验场地测量时，1 组见 6.2.1.3，2 组见 6.3.1.3，均按表 7 查有线网络端口限值。',
      'GB 4824—2025 adopts CISPR 11:2024 identically. For test-site measurements, 6.2.1.3 (Group 1) and 6.3.1.3 (Group 2) both refer wired network ports to Table 7.',
    ],
    limit: [
      '先按 3.1.34 核对联网用途，再查 7.5.2 和 CISPR 32。设备内部互连、网口、交流电源口分别评估。医疗注册所用版本另查适用文件和过渡要求。',
      'Check network use under 3.1.34, then 7.5.2 and CISPR 32. Assess system interconnects, LAN and AC mains separately. Confirm editions and transition rules for medical submissions.',
    ],
  },
  harmonics: {
    title: ['谐波电流', 'Harmonic current'],
    question: ['用电功率差不多，电流波形也一样吗？', 'Can two equal-power loads draw different currents?'],
    everyday: [
      '匀速喝水和只在水杯送到面前时猛喝几口，喝到的总量可以相同。整流后接储能电容的电源，可能只在交流电压接近峰值时集中取电。',
      'Sipping steadily and gulping intermittently can deliver the same amount. A rectifier with a reservoir capacitor may draw most of its current near the voltage peaks.',
    ],
    watch: [
      '从交流源看向主机，再选电流分析仪。台架亮线表示供电，侧栏把示例电流分解成不同频率的分量。',
      'Trace the supply from the source to the device, then select the analyzer. The line shows power flow. The inset separates an example current into components.',
    ],
    distinction: [
      '关注输入电流中每一个适用次数。功率因数、总谐波畸变率和单次谐波是不同的量。',
      'Check each applicable current harmonic. Power factor, total harmonic distortion and an individual harmonic describe different properties.',
    ],
    rule: [
      '核对是否接入公用低压供电系统、每相额定输入电流是否在适用范围，再按产品分类、功率和工况查各次谐波限值。',
      'Check the public low-voltage connection and rated current per phase. Then use the relevant class, power and operating conditions to identify individual limits.',
    ],
    limit: [
      '项目条目以每相不超过 16 A 为范围。超出范围需另查适用文件。谐波分类和 GB 4824 的 A、B 类不能互换。',
      'The project entry covers up to 16 A per phase. Review the relevant document for larger loads. Harmonic classes differ from GB 4824 classes.',
    ],
  },
  flicker: {
    title: ['电压波动与闪烁', 'Voltage fluctuations & flicker'],
    question: ['加热器一开，旁边的灯为什么暗了一下？', 'Why might a lamp dim when a heater starts?'],
    everyday: [
      '几个人共用一段水管，有人突然开大水龙头，其他支路水压也会变。设备电流突变时，供电阻抗上的压降变化会影响同一供电点的电压。',
      'A tap opened suddenly can lower pressure in a shared pipe. A load step changes the voltage drop across the supply impedance and can affect other loads on the same node.',
    ],
    watch: [
      '选交流源，再看设备和分析仪。动画沿用电源台，旁图展示负载切换对电压的影响。屏幕上的柱状图沿用共用模型。',
      'Select the AC source, load and analyzer. The bench is shared. The inset shows how switching affects voltage. Bars on the model are part of its shared screen.',
    ],
    distinction: [
      '这项关注公共供电点的电压变化及相关闪烁。设备自己的显示屏闪一下，还要另查显示和供电链路。',
      'This test concerns voltage variations and associated flicker on the supply. Flicker on the device display itself needs a separate investigation.',
    ],
    rule: [
      '先核对无条件接入和每相额定电流范围。结合负载工作周期、参考阻抗与规定观察时间，分别查看电压变化及短期、长期闪烁指标。',
      'Verify unconditional connection and current per phase. Review the load cycle, reference impedance and observation periods for voltage changes and short- and long-term flicker.',
    ],
    limit: [
      '一次启动变化和反复调功的影响要分别看。判定是否可以简化评估，应满足适用文件的具体条件并保留依据。',
      'Distinguish a single start from repetitive power control. Any simplified assessment needs the conditions and evidence required by the applicable document.',
    ],
  },
  contact: {
    title: ['ESD 接触放电', 'ESD · Contact'],
    question: [
      '静电枪打在旁边的金属板上，主机为什么也可能受扰？',
      'How can a discharge to a nearby plate upset the device?',
    ],
    everyday: [
      '用手敲桌面，旁边的水杯也会震。静电放电时，金属板上迅速变化的电流和电压能在周围形成瞬变场，附近线路也可能拾取扰动。',
      'Tap a table and a nearby glass shakes. Rapid current and voltage changes on a coupling plate create transient fields that nearby circuits can pick up.',
    ],
    watch: [
      '跟着枪头看目标名称。打在设备可触及的导电部分是直接放电，打在水平板或垂直板上演示的是间接放电。',
      'Follow the target name. Contact with accessible conductive parts illustrates direct discharge. Contact with a horizontal or vertical coupling plate illustrates indirect discharge.',
    ],
    distinction: [
      '橙线前段表示分布耦合，后段沿枪的回流线。桌面下没有动画所画的虚拟导电捷径。',
      'The first orange segment represents distributed coupling. The rest follows the gun return cable. There is no physical short through the table.',
    ],
    rule: [
      '先按使用时可触及的部位和表面性质选择方法。把对设备的直接放电和对耦合板的间接放电分开记录，包括点位、极性和功能表现。',
      'Identify accessible surfaces and their material. Log direct and indirect discharges separately, with point, polarity and functional effects.',
    ],
    limit: [
      '台式和落地式参照不同布置。落地示例保留垂直耦合板，未设台式水平耦合板。不可把泄放电缆当作放电枪的回流线。',
      'Tabletop and floor setups differ. The floor example retains the vertical plate without the tabletop HCP. The bleed lead and the gun return have separate roles.',
    ],
  },
  air: {
    title: ['ESD 空气放电', 'ESD · Air'],
    question: ['手还没碰到外壳，为什么就能听见一声响？', 'Why can a spark occur before contact?'],
    everyday: [
      '干燥时伸手去碰金属门把，靠得足够近就可能放电。绝缘面板的按键缝和边框附近也会集中电场，空气击穿后才形成短暂通道。',
      'A spark may jump as a finger approaches a metal handle. Panel seams can concentrate the field. Breakdown creates a brief path across the air gap.',
    ],
    watch: [
      '观察圆头电极移近按键缝和绝缘边框。再切到接触模式，对比目标、枪头和间接耦合板的角色。',
      'Watch the rounded tip approach a seam and insulating trim. Compare the tip, target and role of coupling plates in contact mode.',
    ],
    distinction: [
      '亮点只标出事件，不能从动画量出击穿间距、放电电流或实际次数。',
      'The glow locates an event. It does not measure breakdown gap, current or actual discharge count.',
    ],
    rule: [
      '对不能采用接触法的适用表面，核对空气放电要求。记录点位、环境条件、电极接近方式和实际是否发生放电。',
      'Check air-discharge requirements for eligible surfaces where contact discharge cannot be used. Log the site, environment, approach and whether a discharge occurred.',
    ],
    limit: [
      '外观像金属的涂层须先核对结构与制造商说明。对耦合板的间接放电另看接触模式，不能把两种方法的电压直接等效。',
      'Check construction and manufacturer information for metallic-looking coatings. Indirect discharge to plates belongs in contact mode. Voltage levels are not interchangeable.',
    ],
  },
  rs: {
    title: ['RS 辐射抗扰', 'RS · Radiated immunity'],
    question: [
      '没有连上天线，信号怎么跑进了监护仪？',
      'How can a signal enter a monitor with no antenna connection?',
    ],
    everyday: [
      '拉直的耳机线有时也能收音。射频场照到设备时，导线、开孔和内部走线可能拾取一小部分能量，非线性电路还会让调制节奏出现在低频端。',
      'A headphone lead can act as an antenna. Cables, apertures and internal traces can pick up RF. Nonlinear circuits may convert the modulation into a low-frequency signal.',
    ],
    watch: [
      '看波前从发射天线到均匀域。转台逐面切换，点极化按钮对比电场方向与设备走线的关系。',
      'Follow the wavefront to the uniform field area. The turntable presents successive faces. Toggle polarization to compare the field direction with the wiring.',
    ],
    distinction: [
      '均匀域框说明受控照射范围。它不是校准数据，动画的转面节奏也不代表扫频驻留时间。',
      'The frame marks the intended exposure area. It supplies no calibration data and turn timing does not represent frequency dwell.',
    ],
    rule: [
      'YY 条目按生命支持属性查表，调制选择还要看生理参数监测、控制或测量功能。IEC 路径另看使用环境和相关端口表。',
      'For YY, check life-support status and the rules for functions that measure, control or monitor physiological parameters. For IEC, review intended environment and port tables.',
    ],
    limit: [
      '场地校准、受照面、频段和功能监测要结合试验计划。屏蔽场所的附加条件不能直接推广到普通环境。',
      'Tie calibration, exposure faces, frequency range and monitoring to the plan. Conditions for shielded locations do not automatically apply elsewhere.',
    ],
  },
  prox: {
    title: ['无线近场抗扰', 'Wireless RF proximity'],
    question: ['无线源贴近设备时，为什么还要换频点和调制？', 'Why change frequency and modulation for nearby radios?'],
    everyday: [
      '把手机放在音箱旁，偶尔能听到有节奏的杂音。机内某个输入可能把无线信号的包络转换成干扰，换一种发射方式，现象就可能变化。',
      "A phone near a speaker may produce a rhythmic buzz. A susceptible input can recover a wireless signal's envelope. Another transmission pattern may behave differently.",
    ],
    watch: [
      '动画以较近间距示意无线近场暴露（实测按 3 m，必要时可减至 1 m）。切换极化，比较接口一侧与另一侧可能暴露的线路。',
      'The animation depicts close wireless exposure (actual tests use 3 m, reducible to 1 m). Toggle polarization and compare which paths are exposed on each side.',
    ],
    distinction: [
      '动画把转面和换频点放在一起演示。实际测试要逐项覆盖适用组合，每个面并非只对应一个频点。',
      'Face and frequency change together for illustration. The test plan must cover applicable combinations. A face is not paired to a single frequency.',
    ],
    rule: [
      '对照 IEC 的无线通信设备近距离场要求，逐行核对服务频段、试验频率、调制和等级。动画只轮播部分示例。',
      'Use the IEC wireless proximity requirements to check service bands, frequencies, modulation and levels row by row. The animation cycles through a subset.',
    ],
    limit: [
      'YY 的隔离距离资料与这项近距离抗扰试验用途不同。不能把某一行场强套给全部频点，也不能从示意距离推导临床安全距离。',
      'YY separation guidance serves a different purpose. A single field level cannot stand for every row. The illustrated distance cannot define a clinical safety distance.',
    ],
  },
  surge: {
    title: ['Surge 浪涌', 'Surge · Surge immunity'],
    question: [
      '同一股冲击，为什么有时重启，有时会损伤器件？',
      'Why might one surge cause a reset and another cause damage?',
    ],
    everyday: [
      '猛地关阀会在水管里引起压力冲击。电网切换或雷电感应也可能带来瞬态过电压。能量从哪两点间通过，决定哪些器件承受应力。',
      'A valve snapping shut sends a pressure wave through a pipe. Switching and lightning can produce transient overvoltage. The pair of terminals involved influences which parts are stressed.',
    ],
    watch: [
      '沿箭头从发生器经过耦合网络到电源入口。切换组件，分清发生器输出、施加端口和主机内部的残余应力。',
      'Follow the generator through the coupling network to the power inlet. Distinguish generator output, the applied port and residual stress in the product.',
    ],
    distinction: [
      '一条线只标施加方向，未画全线间或对地回路。不能根据箭头宽度、速度或颜色判断峰值和能量。',
      'One line marks the application path. It omits the full line-to-line or line-to-earth circuit. Width, speed and color do not encode peak stress or energy.',
    ],
    rule: [
      '按适用端口、供电和接地结构，分别核对线间及对地的试验组合、极性、相位和等级。先确认组合波的开路电压和短路电流各代表什么。',
      "Use the applicable port, supply and earthing arrangement to check coupling pairs, polarity, phase and levels. Distinguish the combination wave's open-circuit voltage and short-circuit current.",
    ],
    limit: [
      '无保护地不能单独作为省去全部对地评估的依据。发生异常发热、异味或保护器件损伤，应停试并按实验室安全流程处理。',
      'Absence of protective earth alone cannot settle all coupling decisions. Stop for overheating, odor or damaged protection and use the laboratory safety procedure.',
    ],
  },
  cs: {
    title: ['CS 射频传导', 'CS · Conducted RF'],
    question: [
      '为什么从电缆上加干扰，却在屏幕上看到波动？',
      'Why can a cable disturbance become a display error?',
    ],
    everyday: [
      '长线会像天线一样接收外界广播。试验用受控的射频信号模拟电缆拾取的干扰。前端两路稍有差异，就可能把一起移动的电位变成测量误差。',
      'A cable can act as a receiving antenna. The test simulates picked-up RF under controlled conditions. A small imbalance can turn a shared disturbance into a measurement error.',
    ],
    watch: [
      '看左侧 CDN 向主机注入，再看右侧非注入 CDN 的 50 Ω 端接。橙色箭头演示这个双端口例子的共模回流。',
      'Follow the left CDN to the device. Find the 50 Ω termination on the right, non-injecting CDN. Orange arrows illustrate the common-mode return in this two-port example.',
    ],
    distinction: [
      '端接、校准电平和设备引脚上的实际电压不是同一个量。动画仅展示一种电缆注入法。',
      'Termination, calibration level and actual voltage at a device pin are distinct. The scene depicts one injection method.',
    ],
    rule: [
      '按受试端口、线缆和设备功能确认适用性。YY 要分生命支持属性和指定频带，IEC 另查使用环境、频带和端口脚注。',
      'Check port, cables and function first. YY distinguishes life-support status and specified bands. IEC requires its own environment, band and port checks.',
    ],
    limit: [
      '线缆长度或设备尺寸的例外需逐项查证。患者耦合电缆和模拟手要单独核对，不能从普通电源 CDN 推定患者端接法。',
      'Review any cable-length or size exception individually. Patient-coupled cables and the artificial hand need separate review. A mains CDN cannot establish patient wiring.',
    ],
  },
  dips: {
    title: ['Dips 暂降与中断', 'Dips & interruptions'],
    question: ['灯暗了一下，设备还能撑多久？', 'How long can the device ride through a dip?'],
    everyday: [
      '水龙头短暂停水，水箱里的水还能用一会儿。供电下降时，储能电容或后备电源能否接上，取决于负载、可用能量和切换时间。',
      'A tank can keep water flowing briefly when the tap stops. During a dip, the load, available stored energy and transfer time determine whether power continues.',
    ],
    watch: [
      '看供电线亮度下降、主机状态灯变色再恢复。暂停在变化时，对照旁图的剩余电压和持续区间。',
      'Watch the supply line fade and the status light change and recover. Pause during the change and compare residual voltage and duration in the inset.',
    ],
    distinction: [
      '灯色只标出供电事件，不能证明设备已经报警、重启或通过。中间共用盒体沿用台架外观，这里改变的是供电。',
      'Color marks a supply event. It cannot prove an alarm, reset or pass. The middle housing is shared bench artwork. This mode changes the supply.',
    ],
    rule: [
      '先区分暂降和中断。按各自表格核对试验前的电压基准、剩余电压、周期或时间、起始相位，再约定监测和恢复条件。',
      'Separate dips from interruptions. Verify the pre-test reference, residual voltage, duration or cycle count and starting phase in the appropriate table. Define monitoring and recovery.',
    ],
    limit: [
      'YY 条目另有与生命支持属性、额定输入及每相电流有关的条件。表 10 的例外不能直接扩展到表 11，更不能用自动重启代替安全评价。',
      'The YY record includes conditions involving life-support status, rated input and phase current. Do not transfer Table 10 exceptions to Table 11 or rely on an automatic restart to establish safety.',
    ],
  },
  pfmf: {
    title: ['工频磁场', 'Power-frequency magnetic field'],
    question: ['线圈换了个方向，为什么测量噪声会变化？', 'Why can turning the coil change the noise?'],
    everyday: [
      '像把网兜迎着风或侧着放，穿过开口的量会变。交变磁场穿过设备内的线缆回路时，磁通的变化能感应出电压。',
      'A net intercepts different amounts of wind face-on and edge-on. Changing magnetic flux through a wiring loop can induce a voltage.',
    ],
    watch: [
      '点 X、Y、Z 轴向切换。看线圈平面如何旋转、场箭头如何换向，再想象主机内部有一个方向固定的小回路。',
      'Cycle X, Y and Z. Follow the coil plane and reversing field arrows. Imagine a smaller loop fixed inside the device.',
    ],
    distinction: [
      '线圈转向改变场轴，箭头往复表达交变。动画慢放速度不能用来读工频，磁敏器件还可能直接响应磁场。',
      'Rotation changes the field axis. Reversing arrows illustrate alternation. Playback speed is not mains frequency. Magnetic sensors may also respond directly.',
    ],
    rule: [
      '评估设备内的磁敏器件、回路和使用环境。核对电源频率、适用场强、样品形态和各方向监测功能。',
      'Review magnetic components, loops and environment. Check mains frequency, applicable field strength, mounting and monitored functions in each direction.',
    ],
    limit: [
      'YY 与 IEC 的等级需要分开读。没有独立磁传感器也可能存在感应回路，免测需要明确适用依据。',
      'Read YY and IEC levels separately. Inductive loops may exist without a discrete magnetic sensor. Any exclusion needs a documented basis.',
    ],
  },
  'prox-mag': {
    title: ['近场磁场', 'Proximity magnetic fields'],
    question: [
      '为什么发射环移开一点，干扰就可能消失？',
      'Why can moving the loop change the response so much?',
    ],
    everyday: [
      '两只小线圈靠近时，一个线圈的磁通能穿过另一个。移动发射环会改变重叠的位置和方向，因此面板不同区域的响应可能很不一样。',
      'With two nearby loops, some flux from one links the other. Moving the transmitting loop changes the overlap and orientation. Different panel regions can respond differently.',
    ],
    watch: [
      '对照小环的位置和频点提示，观察场集中在探头附近。切到工频磁场，可以比较大线圈整体覆盖与小环局部照射。',
      'Compare loop position and frequency with the field near the probe. Switch to the power-frequency test to contrast whole-device exposure with a local source.',
    ],
    distinction: [
      '场景同时轮换了示例位置和频点。真实排查需要固定其中一个变量分别比较，不能用这段动画反推热点坐标。',
      'The example changes both position and frequency. Hold one variable fixed in diagnosis. Animation coordinates cannot identify a real hotspot.',
    ],
    rule: [
      '从 IEC 医用并列标准的适用条件入手，核对预期使用环境、可接近区域、磁敏元件和风险分析。再按引用的基础方法核对发射环与试验位置。',
      'Start with the medical collateral requirements. Review environment, accessible regions, susceptible components and risk analysis. Then check the loop and test positions in the referenced method.',
    ],
    limit: [
      'YY 条目无直接对应要求。IEC 61000-4-39 提供试验方法，具体适用频点和等级仍要回到产品要求，不能直接复制动画。',
      'There is no corresponding YY entry here. IEC 61000-4-39 provides a method. Select applicable frequencies and levels from product requirements, not from the animation.',
    ],
  },
};
