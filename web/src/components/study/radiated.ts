import type { Cases } from './model';

export const radiated: Record<'esd' | 'rs' | 'wireless-proximity' | 'pfmf' | 'proximity-mag', Cases> = {
  esd: [
    {
      pin: 'esd-eut',
      name: ['黑屏', 'Blank'],
      question: [
        '枪一响，屏幕黑了，主机还在工作吗？',
        'Does the device keep working when the screen goes blank?',
      ],
      evidence: [
        '按放电方法、点位和极性保存启动计数、显示链日志与实际输出。先确认是否出现持续损伤。',
        'Log discharge type, point, polarity, boot count, display logs and actual output. First rule out lasting damage.',
      ],
      clues: [
        {
          clue: ['输出未断', 'Output intact'],
          cause: [
            '屏幕供电或显示链路可能被瞬态打断，主控仍在运行。',
            'A transient may interrupt panel power or the display link without stopping the controller.',
          ],
          change: [
            '若显示连接处先出错，验证一处排线参考回路连续性改进。',
            'If the display connector fails first, improve one return discontinuity at the flex transition.',
          ],
          check: [
            '相同点位核对黑屏时长、陈旧数据、报警和操作反馈。',
            'At the same point verify blank time, stale data, alarms and controls.',
          ],
        },
        {
          clue: ['主控重启', 'Reboot'],
          cause: [
            '外壳电流经过共用阻抗，可能扰动复位或主控供电。',
            'Enclosure current through shared impedance can upset reset or local supply.',
          ],
          change: [
            '先比复位源与供电记录。若干扰从复位走线耦入，样板上只调整这段走线。',
            'Compare reset and supply logs. If the reset trace is implicated, reroute that section alone.',
          ],
          check: [
            '重测启动计数、状态恢复和实际输出，确认正常复位保护仍有效。',
            'Check reset count, restored state and actual output. Verify normal reset protection.',
          ],
        },
      ],
    },
    {
      pin: 'esd-gun',
      name: ['缝隙误触', 'Seam'],
      question: ['只有靠近按键缝才会自行操作？', 'Does a seam strike trigger a command?'],
      evidence: [
        '记录有无实际放电、表面、环境和按键原始计数，再对照执行日志。',
        'Record actual discharges, surface, environment and raw key counts. Compare command logs.',
      ],
      clues: [
        {
          clue: ['只见计数尖峰', 'Count spike'],
          cause: [
            '局部电场可能经缝隙耦合到高阻触控电极。',
            'Local fields can couple through a seam into a high-impedance electrode.',
          ],
          change: [
            '保持正常按键灵敏度，在设计样板上只改变电极引线与缝隙的相对位置。',
            'On a design sample reroute one electrode lead away from the seam, preserving sensitivity.',
          ],
          check: [
            '在相同方法下比较原始峰值、误触与真实操作响应，复查环境影响。',
            'Compare spikes, false activations and valid touch response under the same method and environment.',
          ],
        },
        {
          clue: ['执行了指令', 'Command issued'],
          cause: [
            '若原始计数稳定而执行日志多出事件，需查数字接口和事件队列。',
            'Stable counts with extra commands suggest an interface or event-queue error.',
          ],
          change: [
            '先离线回放重复事件，若能复现，验证单次事件有效性检查并保留安全操作。',
            'Replay duplicate events offline. If reproduced, test single-event validation while retaining safety actions.',
          ],
          check: [
            '检查意外动作、重复执行、真实按键漏检和紧急操作延迟。',
            'Check unintended or repeated commands, missed presses and critical response times.',
          ],
        },
      ],
    },
    {
      pin: 'esd-vcp',
      name: ['间接放电', 'Indirect'],
      question: ['没打到设备，为什么也会异常？', 'Can an indirect strike upset the product?'],
      evidence: [
        '切到接触模式，区分水平板、垂直板及直接接触。核对泄放与回流线，记录敏感方位。',
        'Use contact mode. Distinguish HCP, VCP and direct events. Verify bleed and return paths. Log sensitive faces.',
      ],
      clues: [
        {
          clue: ['靠接口一侧', 'Port side'],
          cause: [
            '板上瞬变场可能耦合到接口或线束，造成通信错误。',
            'The plate transient may couple into a connector or harness and corrupt communication.',
          ],
          change: [
            '若接口错误先于其他异常，验证产品入口已有屏蔽的单处端接改进。',
            "If port errors come first, evaluate one improved termination of the product's existing shield.",
          ],
          check: [
            '复测原侧和其他规定方位，对照错误帧、恢复和功能中断。',
            'Retest that face and others in scope. Compare errors, recovery and outages.',
          ],
        },
        {
          clue: ['靠面板一侧', 'Panel side'],
          cause: [
            '显示排线与返回线围成的回路可能拾取瞬变场。',
            'The display flex and its return can form a susceptible loop.',
          ],
          change: [
            '在设计样板上仅缩小显示信号与其返回路径的回路面积。',
            'Reduce only the signal-return loop area of the display interconnect on a prototype.',
          ],
          check: [
            '核对屏幕、报警与真实数据更新，再按计划进行直接和间接测试。',
            'Verify display, alarms and fresh data. Repeat applicable direct and indirect tests.',
          ],
        },
      ],
    },
    {
      pin: 'esd-grp',
      name: ['难复现', 'Variable'],
      question: ['同一点有时出错、有时正常？', 'Why do nominally identical strikes differ?'],
      evidence: [
        '区分空气击穿差异、残留电荷和样机工作阶段。任何疑似损伤先停试。',
        'Separate air-gap variability, residual charge and operating phase. Stop if damage is suspected.',
      ],
      clues: [
        {
          clue: ['随放电条件变', 'Event varies'],
          cause: [
            '表面状态、位置或前次电荷会影响实际放电过程。',
            'Surface, position or residual charge can alter the event.',
          ],
          change: [
            '优先复核发生器状态与规定泄放流程。恢复一致条件，不修改样机。',
            'Verify generator condition and specified discharge procedure. Restore consistency before changing the device.',
          ],
          check: [
            '保留实际事件、点位、极性和环境，确认差异是否缩小。',
            'Log actual events, points, polarity and environment. Check reproducibility.',
          ],
        },
        {
          clue: ['随工作阶段变', 'State varies'],
          cause: [
            '采样、通信或写入窗口可能只在特定时刻易受扰。',
            'Sampling, communication or data writes can be sensitive in specific windows.',
          ],
          change: [
            '隔离受影响事务后，用无干扰回放比较一次完整性检查和恢复处理。',
            'Isolate the transaction and evaluate one integrity and recovery change in quiet replay.',
          ],
          check: [
            '覆盖完整工作周期，检查保存数据、报警和安全输出，不能避开敏感时段。',
            'Cover the full cycle. Check stored data, alarms and safe outputs, including vulnerable windows.',
          ],
        },
      ],
    },
  ],
  rs: [
    {
      pin: 'antenna',
      name: ['特定频段', 'Band'],
      question: ['为什么扫到一小段频率才报警？', 'Why does one narrow band trigger an alarm?'],
      evidence: [
        '先核对场校准、实际功能和监测链。对齐频率、调制、极化与设备原始记录。',
        'Check field calibration, actual function and monitoring. Align frequency, modulation, polarization and device logs.',
      ],
      clues: [
        {
          clue: ['原始信号偏移', 'Input drifts'],
          cause: [
            '电缆拾取射频，前端非线性可能检出包络并造成基线漂移。',
            'Cable pickup and front-end detection can shift the baseline.',
          ],
          change: [
            '先确认受扰通道。样板只改善两侧输入高频滤波的匹配，保持信号带宽。',
            'Identify the affected channel. Improve RF filter matching on the input pair while preserving bandwidth.',
          ],
          check: [
            '重测峰值偏差和邻频，核对信号精度、响应速度与报警延迟。',
            'Retest worst and neighboring frequencies. Check accuracy, response and alarm delay.',
          ],
        },
        {
          clue: ['只有报警事件', 'Alarm only'],
          cause: [
            '若输入无异常，误事件可能来自数字接口或报警状态机。',
            'With stable inputs, a false event may arise in an interface or alarm logic.',
          ],
          change: [
            '回放事件序列并交叉核对日志。若复现，单独验证事件完整性检查，保留报警。',
            'Replay the event sequence against logs. If reproduced, verify one event-integrity check while retaining alarms.',
          ],
          check: [
            '真实触发和无触发两种工况都要验证，比较漏报、误报与延迟。',
            'Test true and absent triggers. Compare missed alarms, false alarms and latency.',
          ],
        },
      ],
    },
    {
      pin: 'turntable',
      name: ['单面异常', 'One face'],
      question: ['只有朝向天线的一面出问题？', 'Is one face particularly sensitive?'],
      evidence: [
        '复现面向角和极化，标出该面开口、线缆出口及最先失效的功能。',
        'Repeat bearing and polarization. Mark exposed openings, cable exits and the first function affected.',
      ],
      clues: [
        {
          clue: ['接口侧', 'Connector'],
          cause: [
            '电缆与入射电场方向耦合较强，扰动经接口进入。',
            'A cable aligned with the field can drive RF into the port.',
          ],
          change: [
            '确认相关电缆后，对产品原有屏蔽的入口端接做一次对照。',
            'Identify the cable and trial one change to its existing product-side shield termination.',
          ],
          check: [
            '不改变试验线束，重新覆盖各面和极化。复核通信、漏电流和发射。',
            'Keep test routing fixed. Revisit faces and polarizations. Check data integrity, leakage and emissions.',
          ],
        },
        {
          clue: ['开窗侧', 'Window'],
          cause: [
            '屏幕开口或导电层间隙可能让局部电路受到更强照射。',
            'A display opening or discontinuous coating may expose local circuits.',
          ],
          change: [
            '若结构允许，在设计样机验证一处屏蔽边缘连续性改进。',
            'Where the design permits it, improve continuity along one screen-shield edge.',
          ],
          check: [
            '复测各面、查看显示效果和触控灵敏度，复核绝缘与温升。',
            'Retest faces. Review display, touch sensitivity, insulation and heating.',
          ],
        },
      ],
    },
    {
      pin: 'eut',
      name: ['通信停顿', 'Link'],
      question: ['链路停顿时，帧还在到达吗？', 'Do frames arrive during the stall?'],
      evidence: [
        '对照两端序号、校验、看门狗和现场功能，排除监测电脑自身受扰。',
        'Compare sequence, checksums, watchdog and actual function. Exclude the monitoring computer.',
      ],
      clues: [
        {
          clue: ['两端有错帧', 'Frame errors'],
          cause: [
            '高频共模电流经过不平衡的接口，可能形成差模噪声。',
            'RF common current through an unbalanced interface can become differential noise.',
          ],
          change: [
            '核查收发引脚两侧的保护与滤波寄生，验证一个更对称的接口布局。',
            'Review protection and filter parasitics. Evaluate one more symmetric port layout.',
          ],
          check: [
            '比较误码、最长中断和有效吞吐，复核正常速率信号完整性。',
            'Compare errors, longest interruption and throughput. Check normal-speed signal quality.',
          ],
        },
        {
          clue: ['帧正常但卡住', 'Frames valid'],
          cause: [
            '若底层帧仍有效，接收队列、调度或超时处理可能停滞。',
            'Valid frames point to a receive queue, scheduling or timeout issue.',
          ],
          change: [
            '先在离线回放中重现时序，再验证受限恢复逻辑，避免旧指令重复执行。',
            'Reproduce timing offline, then evaluate bounded recovery without repeating stale commands.',
          ],
          check: [
            '检查实时数据新鲜度、失联提示和恢复期间的安全输出。',
            'Check data age, link-loss indication and safe output during recovery.',
          ],
        },
      ],
    },
    {
      pin: 'absorbers',
      name: ['重复性差', 'Variation'],
      question: ['同一频率，换次测试就不一样？', 'Why does a repeated exposure differ?'],
      evidence: [
        '复查均匀域、试验距离、驻留、极化、附件和设备运行阶段的记录。',
        'Review field calibration, distance, dwell, polarization, accessories and operating stage.',
      ],
      clues: [
        {
          clue: ['参考读数异常', 'Field suspect'],
          cause: [
            '放大器、馈线、场地或监测回路变化可能造成非预期激励。',
            'Amplifier, feed, site or monitoring changes may alter exposure.',
          ],
          change: [
            '暂停产品改动，由实验室复核链路与校准，恢复可追溯的场条件。',
            'Pause redesign. Have the lab verify the chain and restore traceable field conditions.',
          ],
          check: [
            '复测参考配置与原样机，确认输入功率和场校准记录匹配。',
            'Repeat the reference and original setup. Verify forward power against calibration records.',
          ],
        },
        {
          clue: ['只随功能变', 'State-linked'],
          cause: [
            '设备某个采样或传输阶段可能有单独的薄弱路径。',
            'One acquisition or transmission state may expose a distinct path.',
          ],
          change: [
            '保持规定照射条件，先让监测覆盖完整周期，再针对最先异常的接口做单项对照。',
            'Keep required exposure. Monitor the full cycle and compare a single change at the first affected interface.',
          ],
          check: [
            '复核全功能周期和各适用面，并在原敏感点附近再次确认。',
            'Cover the full functional cycle and applicable faces. Recheck the susceptible band.',
          ],
        },
      ],
    },
  ],
  'wireless-proximity': [
    {
      pin: 'antenna',
      name: ['特定信号', 'Signal'],
      question: ['换一种无线信号就异常？', 'Why does one radio signal cause trouble?'],
      evidence: [
        '分开记录频点、调制、场强、照射位置和功能状态。动画同时轮换的变量需要逐一核对。',
        'Log frequency, modulation, level, site and state separately. The animation cycles variables together.',
      ],
      clues: [
        {
          clue: ['跟随包络', 'Envelope'],
          cause: [
            '前端检波可能把脉冲包络变成低频伪信号。',
            'A nonlinear front end can turn a pulsed envelope into a spurious slow signal.',
          ],
          change: [
            '比对受扰节奏和输入原码。若一致，验证输入端一处高频旁路布局改进。',
            'Compare raw input timing with the envelope. If correlated, test one RF bypass layout improvement.',
          ],
          check: [
            '在原组合和相邻适用组合复查偏差、带宽、响应与报警。',
            'Check the original and related applicable combinations for error, bandwidth, response and alarms.',
          ],
        },
        {
          clue: ['跟随载波', 'Carrier'],
          cause: [
            '开口、排线或接口可能对特定波长耦合更强。',
            'A seam, flex or port can couple more strongly at a particular wavelength.',
          ],
          change: [
            '定位靠近敏感点的一条排线，试验样板上仅改善其信号回流连续性。',
            'Locate a flex near the sensitive area. Change just its signal-return continuity on a prototype.',
          ],
          check: [
            '重新覆盖适用频点、位置和极化，确认新频段没有变差。',
            'Cover applicable frequencies, positions and polarizations. Check for newly susceptible bands.',
          ],
        },
      ],
    },
    {
      pin: 'eut',
      name: ['音频杂音', 'Audio'],
      question: ['扬声器出现有节奏的响声？', 'Is a rhythmic buzz coming from the speaker?'],
      evidence: [
        '先用设备日志和独立记录确认是报警内容变化、音频链噪声还是监测麦克风拾取。',
        'Use logs and independent monitoring to distinguish alarm content, audio noise and microphone pickup.',
      ],
      clues: [
        {
          clue: ['音频链拾取', 'Audio pickup'],
          cause: [
            '音频输入或功放前级可能检出射频包络。',
            'The audio input or amplifier can detect a radio envelope.',
          ],
          change: [
            '若影响从前级开始，试一个与音频带宽相容的输入射频滤波改动。',
            'If pickup starts before amplification, trial one input RF filter change compatible with the audio band.',
          ],
          check: [
            '对比杂音、语音清晰度、报警可辨识度和规定声输出。',
            'Compare noise, speech clarity, alarm recognition and required sound output.',
          ],
        },
        {
          clue: ['报警本身变化', 'Alarm changes'],
          cause: [
            '若报警事件日志同时异常，干扰可能进入测量或控制链。',
            'An abnormal event log suggests interference before audio generation.',
          ],
          change: [
            '找到最早的错误输入，先验证该信号入口的共模抑制，保留所有报警功能。',
            'Locate the earliest bad input and test common-mode suppression there. Retain all alarm functions.',
          ],
          check: [
            '用真实和模拟异常工况复核报警延迟、漏报和误报。',
            'Check latency, missed and false alarms with controlled bench conditions.',
          ],
        },
      ],
    },
    {
      pin: 'turntable',
      name: ['局部异常', 'Hotspot'],
      question: ['只在靠近某个角落时出错？', 'Does only one corner react?'],
      evidence: [
        '关联面板区域、线束入口、调制和实际受影响功能。保持规定距离和姿态。',
        'Map the region, harness entry, modulation and affected function. Keep specified spacing and pose.',
      ],
      clues: [
        {
          clue: ['接口附近', 'Near port'],
          cause: [
            '局部强场可能在连接器与板内走线过渡处产生共模电流。',
            'A local field can drive common current at the connector transition.',
          ],
          change: [
            '先确认接口相关性，仅改善该段原有屏蔽端接或参考连续性中的一项。',
            'Confirm port correlation, then improve a single shield termination or reference discontinuity.',
          ],
          check: [
            '复测接近接口的各适用面，核对通信、漏电流和配件兼容性。',
            'Retest applicable port-facing sites. Check links, leakage and accessories.',
          ],
        },
        {
          clue: ['面板中心', 'At display'],
          cause: [
            '高阻输入、触摸电极或排线可能离开窗很近。',
            'A high-impedance input, electrode or flex may sit near the window.',
          ],
          change: [
            '若原始计数先异常，验证电极引线与敏感走线之间的一处布线调整。',
            'If raw counts change first, trial one separation change between electrode and adjacent sensitive traces.',
          ],
          check: [
            '检查误触、漏触和正常显示，覆盖不同功能画面。',
            'Check false and missed touches and normal display across operating screens.',
          ],
        },
      ],
    },
    {
      pin: 'eut',
      name: ['无线掉线', 'Radio'],
      question: ['设备自己的无线连接也掉了？', "Did the product's own wireless link drop?"],
      evidence: [
        '区分射频功能中断、主控停机和对端掉线。保留链路质量、序号和关键输出记录。',
        'Separate radio loss, controller failure and peer loss. Save link quality, sequence and critical output.',
      ],
      clues: [
        {
          clue: ['仅无线链路', 'Radio only'],
          cause: [
            '收发机可能受强邻近信号影响而降低接收能力。',
            'A nearby signal may reduce receiver sensitivity.',
          ],
          change: [
            '先区分抗扰度与无线共存评价。若接收机阻塞得到证实，单独验证前端选择性。',
            'Separate immunity and coexistence. If blocking is confirmed, evaluate receiver selectivity independently.',
          ],
          check: [
            '核对正常灵敏度、连接恢复、数据有效期和失联提醒，另查无线法规影响。',
            'Check sensitivity, recovery, data age and link-loss indication. Review radio approval impacts.',
          ],
        },
        {
          clue: ['整机同时停', 'Whole system'],
          cause: [
            '主控供电、复位或数据总线可能同时拾取射频。',
            'Supply, reset or the data bus may be picking up RF alongside the radio.',
          ],
          change: [
            '根据复位和供电记录定位最先受扰节点，只验证该节点的一处回路改进。',
            'Use reset and supply logs to identify the first affected node and improve one local return.',
          ],
          check: [
            '复查整机启动记录、报警、关键输出与预期无线功能。',
            'Recheck boots, alarms, essential outputs and intended radio operation.',
          ],
        },
      ],
    },
  ],
  pfmf: [
    {
      pin: 'mag-coil',
      name: ['工频条纹', 'Hum'],
      question: ['波形里出现稳定的工频纹波？', 'Is a stable mains ripple visible?'],
      evidence: [
        '使用合适的模拟输入，对照施场前后的原始波形和场轴，先排除原有电源纹波。',
        'Use a suitable simulator. Compare raw traces before and during exposure across axes. Check pre-existing ripple.',
      ],
      clues: [
        {
          clue: ['随轴向改变', 'Axis-linked'],
          cause: [
            '回路法线与场轴夹角改变，链接磁通和感应电压随之改变。',
            'Angle to the loop normal changes linked flux and induced voltage.',
          ],
          change: [
            '在产品内部样线只缩小一对信号与返回线围成的面积，保留规定外部布置。',
            'Reduce one internal signal-return loop area on a design sample. Keep external setup fixed.',
          ],
          check: [
            '复测各轴工频分量、测量精度、带宽和报警响应。',
            'Retest each axis for hum, accuracy, bandwidth and alarm response.',
          ],
        },
        {
          clue: ['施场前已有', 'Already present'],
          cause: [
            '同频成分可能来自原有供电或监测附件，不能只凭频率归因于外加磁场。',
            'A matching frequency may come from the supply or monitor rather than the applied field.',
          ],
          change: [
            '核对模拟器、辅助电源和监测链，先消除一个已确认的背景误差。',
            'Check simulator, auxiliary supply and monitoring. Correct one confirmed baseline error.',
          ],
          check: [
            '保留有场与无场对照，确认剩余变化是否跟随磁场。',
            'Keep field-on and field-off records. Check which remaining changes follow the field.',
          ],
        },
      ],
    },
    {
      pin: 'mag-eut',
      name: ['零点漂移', 'Offset'],
      question: ['为什么磁敏传感器的零点会偏？', 'Why might a magnetic sensor offset shift?'],
      evidence: [
        '对齐传感器原始量、温度、偏置和各轴响应，比较撤场后的恢复过程。',
        'Align raw sensor readings, temperature, bias and response by axis. Observe field-off recovery.',
      ],
      clues: [
        {
          clue: ['撤场即恢复', 'Reversible'],
          cause: [
            '敏感轴上的外场直接叠加到被测量，或使前级工作点变化。',
            'External field can add to the sensed quantity or shift the front-end operating point.',
          ],
          change: [
            '确认敏感轴后，在产品结构样板验证一种位置或朝向调整，保持有效量程。',
            'Identify the sensitive axis. Trial one component position or orientation change within the product, preserving range.',
          ],
          check: [
            '复查所有轴、零点、满量程精度和真实目标响应。',
            'Check every axis, zero, full-scale accuracy and response to the intended target.',
          ],
        },
        {
          clue: ['撤场仍偏', 'Persistent'],
          cause: [
            '磁性部件剩磁、温漂或自动校零状态变化都可能留下偏差。',
            'Remanence, temperature drift or auto-zero state can leave a persistent shift.',
          ],
          change: [
            '保留状态并停止盲目重校。分清温度和存储偏置后再对照一个可疑部件。',
            'Preserve state before recalibration. Separate temperature and stored offsets, then compare one suspect part.',
          ],
          check: [
            '核对恢复曲线、重复性和校准数据完整性，再决定可否使用。',
            'Review recovery, repeatability and calibration integrity before release.',
          ],
        },
      ],
    },
    {
      pin: 'mag-coil',
      name: ['误动作', 'Trigger'],
      question: ['为什么会出现虚假的开关动作？', 'Why might a switch trigger unexpectedly?'],
      evidence: [
        '核对霍尔、干簧或位置传感器的原始状态，再看控制器是否真的发出了动作命令。',
        'Check Hall, reed or position-sensor state before checking controller commands.',
      ],
      clues: [
        {
          clue: ['传感器先动作', 'Sensor first'],
          cause: [
            '外场叠加在工作磁场上，可能让传感器越过动作边界。',
            'External flux can add to the operating field and cross the switching point.',
          ],
          change: [
            '保持安全联锁，评估一项内部传感器与目标磁体的几何配合改进。',
            'Keep safety interlocks intact. Evaluate one internal sensor-to-target alignment improvement.',
          ],
          check: [
            '验证各轴下误触发和真实触发、迟滞、容差与装配差异。',
            'Verify false and real switching, hysteresis and assembly tolerance for all axes.',
          ],
        },
        {
          clue: ['原始状态正常', 'Sensor stable'],
          cause: [
            '引线感应或输入判定可能在控制端产生错误边沿。',
            'Lead pickup or input processing can create a false edge at the controller.',
          ],
          change: [
            '回放输入时序，若与线束拾取一致，先缩小机内信号回路。',
            'Replay input timing. If pickup is supported, reduce the internal signal loop.',
          ],
          check: [
            '对照传感器端和控制端的边沿，复查响应时间及联锁功能。',
            'Compare sensor and controller edges. Verify response and interlocks.',
          ],
        },
      ],
    },
    {
      pin: 'mag-grp',
      name: ['结果漂移', 'Variation'],
      question: ['为什么换个位置读数就差很多？', 'Why do readings vary between runs?'],
      evidence: [
        '核对线圈位置、轴向、有效区域、背景磁场和样机内部线束固定方式。',
        'Review coil location, axis, effective volume, background field and internal harness retention.',
      ],
      clues: [
        {
          clue: ['参考场也变', 'Field changes'],
          cause: [
            '邻近导磁物、线圈位置或驱动状态可能影响局部场。',
            'Nearby magnetic objects, coil pose or drive may alter the local field.',
          ],
          change: [
            '先由实验室恢复规定条件并核查场校准，暂不修改设备。',
            'Restore prescribed conditions and verify field calibration before changing the device.',
          ],
          check: [
            '用相同样机和工况重复核验参考场及功能表现。',
            'Repeat with the same unit and state. Verify both reference field and function.',
          ],
        },
        {
          clue: ['参考场稳定', 'Stable field'],
          cause: [
            '不同样机的内部线束位置或传感器安装角度可能不同。',
            'Internal harness location or sensor angle may vary by unit.',
          ],
          change: [
            '对照装配记录，在样机只改进一个线束固定点的重复定位。',
            'Compare assembly records. Improve repeatability at one internal harness anchor.',
          ],
          check: [
            '同一布置比较多台样机和各磁场轴，复查装配公差。',
            'Compare units and axes in one setup and verify assembly tolerance.',
          ],
        },
      ],
    },
  ],
  'proximity-mag': [
    {
      pin: 'mag-loop',
      name: ['局部热点', 'Hotspot'],
      question: ['发射环只靠近某一区域才会出错？', 'Does one small area react to the loop?'],
      evidence: [
        '按面板区域、探头方向和频点分别记录。先排除定位和间距误差，避免把同时变化的条件混在一起。',
        'Log panel site, probe orientation and frequency separately. Check positioning before attributing a failure.',
      ],
      clues: [
        {
          clue: ['沿排线分布', 'Along flex'],
          cause: [
            '排线与回流之间的面积可能截获较多局部磁通。',
            'A flex and its return may enclose a large area of local flux.',
          ],
          change: [
            '在产品样板上只改善一处排线与回流的邻近关系，保持面板和试验位置。',
            'Bring one internal flex return closer on a prototype. Preserve the panel and exposure position.',
          ],
          check: [
            '复核原热点、相邻区域和其他适用方向，核对接口带宽和可靠性。',
            'Revisit the hotspot, adjacent areas and applicable orientations. Verify bandwidth and reliability.',
          ],
        },
        {
          clue: ['集中在器件', 'At a part'],
          cause: [
            '磁敏元件、耦合线圈或磁件可能直接拾取局部磁场。',
            'A magnetic sensor, pickup coil or core may directly respond to the local field.',
          ],
          change: [
            '在结构样板中仅改变该元件相对于外壳的位置，保留正常感测功能。',
            "Change only that part's location within the prototype while preserving its intended sensing.",
          ],
          check: [
            '检查原区域和移动后新区域，比较灵敏度、准确性和装配偏差。',
            'Check both original and new regions, sensitivity, accuracy and assembly variation.',
          ],
        },
      ],
    },
    {
      pin: 'mag-eut',
      name: ['单频异常', 'One band'],
      question: ['同一区域只有一个频点异常？', 'Does only one frequency affect this area?'],
      evidence: [
        '保持位置与方向，分开比较不同频率、调制和功能状态。实际施加按适用表执行。',
        'Hold site and orientation fixed. Compare frequency, modulation and function separately under the applicable plan.',
      ],
      clues: [
        {
          clue: ['跟随载波', 'Carrier'],
          cause: [
            '线圈、输入电容或线束寄生可能形成选择性响应。',
            'Coils, input capacitance or harness parasitics may create selective pickup.',
          ],
          change: [
            '确认共振证据后，在研发样板验证一项不影响目标频段的阻尼设计。',
            'Confirm resonance, then evaluate one damping design that preserves the operating band.',
          ],
          check: [
            '复测适用频点和位置，兼查正常读写距离或目标信号灵敏度。',
            'Recheck applicable frequencies and positions plus intended read range or sensitivity.',
          ],
        },
        {
          clue: ['跟随调制', 'Modulation'],
          cause: [
            '受扰输入可能解调包络，产生与调制同步的伪信号。',
            'The affected input may demodulate the envelope into a false signal.',
          ],
          change: [
            '对比前端原始值和判定结果，若前端已有伪信号，验证一处滤波匹配改动。',
            'Compare raw and processed data. For front-end artifacts, trial one input matching improvement.',
          ],
          check: [
            '对照伪信号、真实响应、报警时序与正常工作带宽。',
            'Compare artifacts, valid response, alarm timing and normal bandwidth.',
          ],
        },
      ],
    },
    {
      pin: 'mag-loop',
      name: ['读写错误', 'Readout'],
      question: ['靠近读写区域后，数据是否还可信？', 'Can the data be trusted near the read zone?'],
      evidence: [
        '先区分设备预期的 RFID 功能与其他电路受扰。保留标签识别、数据校验和执行记录。',
        'Distinguish intended RFID operation from other circuits. Save identification, integrity and action logs.',
      ],
      clues: [
        {
          clue: ['无法识别', 'No read'],
          cause: [
            '接收链受到强信号影响，可能暂时读不到正常目标。',
            'A strong signal can temporarily desensitize the intended receiver.',
          ],
          change: [
            '若故障集中在接收通道，评估一个保持工作带宽的前端动态范围改进。',
            'If the receiver is affected, evaluate one dynamic-range improvement preserving operating bandwidth.',
          ],
          check: [
            '验证正常识别范围、未识别提示和撤场后的恢复，不假设读不到就安全。',
            'Check normal range, unread indication and field-off recovery. Assess failed reads explicitly.',
          ],
        },
        {
          clue: ['识别结果异常', 'Invalid data'],
          cause: [
            '错误帧、上次缓存或半次更新可能导致错误关联。',
            'Bad frames, stale values or partial updates can cause incorrect associations.',
          ],
          change: [
            '先离线回放异常序列，验证一次完整数据核对后再允许状态更新的逻辑。',
            'Replay the sequence offline. Evaluate a complete-data check before committing a state change.',
          ],
          check: [
            '验证错误数据被识别、旧记录不冒充新值，并检查正常响应延时。',
            'Verify invalid data indication, stale-data handling and valid response latency.',
          ],
        },
      ],
    },
    {
      pin: 'mag-grp',
      name: ['结果不稳', 'Variation'],
      question: [
        '换一套外壳或附件，敏感区域就变了？',
        'Does the affected area move with accessories or housing?',
      ],
      evidence: [
        '对照探头定位图、间距、附近金属、内部磁性部件和配件型号。',
        'Compare probe maps, spacing, nearby metal, internal magnetic parts and accessories.',
      ],
      clues: [
        {
          clue: ['位置难重复', 'Position varies'],
          cause: [
            '近场空间梯度较大，较小的位置差异也会改变局部激励。',
            'A steep near-field gradient makes exposure sensitive to positioning.',
          ],
          change: [
            '先按规定参考点恢复定位，由实验室核实探头与场校准，固定照片记录。',
            'Restore the defined reference points. Have the lab verify loop calibration and document positions.',
          ],
          check: [
            '同一配置重复定位，比较结果分布，不能移远探头消除故障。',
            'Reposition reproducibly and compare spread. Do not move the probe away to avoid a failure.',
          ],
        },
        {
          clue: ['跟随金属附件', 'Metal accessory'],
          cause: [
            '金属附件的涡流和磁路变化可能重新分配局部场。',
            'Eddy currents and altered flux paths in metal can redistribute local fields.',
          ],
          change: [
            '在允许的产品配置内对照单一附件，定位后再评估一项内部走线调整。',
            'Compare one allowed accessory at a time. After localization, assess one internal routing change.',
          ],
          check: [
            '保留规定附件并覆盖各适用区域，确认没有新热点、功能下降或温升。',
            'Retain required accessories. Recheck applicable areas for new hotspots, functional loss and heating.',
          ],
        },
      ],
    },
  ],
};
