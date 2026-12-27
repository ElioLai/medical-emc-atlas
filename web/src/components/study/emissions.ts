import type { Cases } from './model';

export const emissions: Record<'re' | 'ce' | 'harmonics' | 'flicker', Cases> = {
  re: [
    {
      pin: 'eut',
      name: ['窄带峰', 'Peaks'],
      question: ['一排窄峰是不是同一个源？', 'Do these peaks share a source?'],
      evidence: [
        '保留峰频、间距、工作模式和极化。先复查背景与接收机是否过载，再对照时钟或开关频率。',
        'Log frequencies, spacing, mode and polarization. Check ambient signals and receiver overload before comparing clocks.',
      ],
      clues: [
        {
          clue: ['随时钟移动', 'Tracks clock'],
          cause: [
            '谐波随数字时钟同步移动，快速边沿可能让高次分量沿返回路径泄出。',
            'Moving harmonics suggest a clock. Fast edges can drive higher orders through discontinuous returns.',
          ],
          change: [
            '在研发样板上对定位到的单一路径试用器件允许的较慢驱动边沿，保持业务速率。',
            'Try one supported slower edge setting on the identified prototype trace, retaining data rate.',
          ],
          check: [
            '比较整组峰和邻频，复查时序余量、误码和最高负载下的功能。',
            'Compare the full comb and neighbors. Recheck timing margin, errors and maximum load.',
          ],
        },
        {
          clue: ['随电源节拍', 'Tracks supply'],
          cause: [
            '间距对应开关频率，脉动回路或其寄生振铃可能向外辐射。',
            'Spacing follows the converter. A switching loop or its ringing may radiate.',
          ],
          change: [
            '确认近场热点后，在样板只缩小高频换流回路，保留原负载和外部连接。',
            "After localizing the source, shrink just the converter's commutation loop on a prototype. Keep loads and connections fixed.",
          ],
          check: [
            '同一姿态比较谐波与宽带底噪，再核对温升、效率及传导发射。',
            'Compare harmonics and noise floor at the same pose. Review temperature, efficiency and CE.',
          ],
        },
      ],
    },
    {
      pin: 'eut',
      name: ['宽带抬升', 'Broadband'],
      question: ['一片频段一起抬高，先找哪里？', 'What lifted a whole band?'],
      evidence: [
        '记录负载变化与谱线的时间关系。对照近场定位和线束电流，排除环境底噪。',
        'Correlate spectra with load changes. Compare near-field localization and harness current after checking ambient noise.',
      ],
      clues: [
        {
          clue: ['电源区最强', 'Supply area'],
          cause: [
            '开关节点的尖锐振铃能同时激励多条辐射路径。',
            'Switch-node ringing can excite several radiating paths.',
          ],
          change: [
            '若振铃频带吻合，评估一个经器件应力核算的阻尼方案，其他部分不动。',
            'If the bands agree, evaluate a single damping change after reviewing component stress.',
          ],
          check: [
            '核对振铃、辐射和损耗是否一起改善。若振铃降低而辐射不变，再查线束。',
            'Check ringing, emissions and losses. If only ringing improves, investigate the harness.',
          ],
        },
        {
          clue: ['线束电流同步', 'Cable current'],
          cause: [
            '线束上的共模电流可沿整根电缆辐射，板上局部探头未必读到最大值。',
            'Common-mode current can radiate along the whole cable without a large local PCB reading.',
          ],
          change: [
            '先查端口回流，在样板验证一个兼容接口带宽的共模抑制方案。',
            'Review the port return. Trial one common-mode suppression option compatible with interface bandwidth.',
          ],
          check: [
            '比较线束电流和远场峰值，复核信号质量、漏电流及正常附件组合。',
            'Compare cable current and far-field peaks. Check signal integrity, leakage and accessories.',
          ],
        },
      ],
    },
    {
      pin: 'turntable',
      name: ['方向敏感', 'Bearing'],
      question: ['为什么只在某个方向超限？', 'Why only one direction?'],
      evidence: [
        '先复现方位、天线位置和极化，标记当时面向天线的接缝与电缆出口。',
        'Repeat the bearing, antenna position and polarization. Mark which seam and cable exit face the antenna.',
      ],
      clues: [
        {
          clue: ['对准接缝', 'At a seam'],
          cause: [
            '局部表面电流在接触不连续处绕行，接缝可能成为泄漏口。',
            'A seam can radiate where surface current detours around poor contact.',
          ],
          change: [
            '在屏蔽设计允许的结构上，仅改善这处接缝的连续接触，保留安全间距。',
            'On an intended shield, improve continuity at that seam only. Preserve safety clearances.',
          ],
          check: [
            '比较接缝近场和全方位峰值，复查拆装一致性与绝缘。',
            'Compare local and all-bearing peaks. Check reassembly consistency and insulation.',
          ],
        },
        {
          clue: ['对准线缆', 'At a cable'],
          cause: [
            '线缆的辐射与极化匹配时，特定朝向会更强。',
            'A radiating cable may align with the receiving polarization at one bearing.',
          ],
          change: [
            '用电流探头作辅助定位，验证产品接口处单一屏蔽端接改动，不挪测试线。',
            'Use a current probe for diagnosis. Evaluate one product-side shield termination change without moving test cables.',
          ],
          check: [
            '保持线型和布置，重新搜索两种极化的最大值，别只验原来的角度。',
            'Keep cable and setup fixed. Search both polarizations again, including other angles.',
          ],
        },
      ],
    },
    {
      pin: 'eut',
      name: ['高频峰', 'High band'],
      question: ['高频峰只在高速数据传输时出现吗？', 'Does the peak need high-speed traffic?'],
      evidence: [
        '记录接口速率、数据活动和接收天线覆盖位置。确认待测频段和场地有效范围。',
        'Log interface rate, traffic and antenna coverage. Confirm applicable band and validated site range.',
      ],
      clues: [
        {
          clue: ['随数据活动', 'Traffic-linked'],
          cause: [
            '高速差分线不平衡可激发共模分量，从连接器和外接线辐射。',
            'Imbalanced high-speed pairs can excite common mode at a connector and cable.',
          ],
          change: [
            '定位转换点后，只改善连接器附近的差分走线对称性和连续参考。',
            'After locating conversion, correct symmetry at one connector transition while maintaining a continuous reference.',
          ],
          check: [
            '比较原峰与新的最强峰，复核眼图、误码和正常传输速率。',
            'Compare the original and new worst peaks. Recheck eye quality, errors and data rate.',
          ],
        },
        {
          clue: ['空闲也存在', 'Also at idle'],
          cause: [
            '链路空闲时，参考时钟或显示时钟仍可能工作。',
            'Reference or display clocks may remain active while the link is idle.',
          ],
          change: [
            '先用工作日志识别常开时钟，再验证单处时钟返回路径的连续性改进。',
            'Use mode logs to identify an active clock. Improve one discontinuity in its return path.',
          ],
          check: [
            '覆盖待机与活动模式、各受测面和极化，确认没有漏掉更高频的新峰。',
            'Check idle and active states, faces and polarizations. Look for new peaks at higher frequencies.',
          ],
        },
      ],
    },
  ],
  ce: [
    {
      pin: 'ce-lisn',
      name: ['窄峰', 'Peaks'],
      question: ['电源端子为什么出现等间距峰？', 'Why are terminal peaks regularly spaced?'],
      evidence: [
        '保留线别、频率、检波器和负载。将峰间距与各级电源节拍比较，先核对背景和测量通道。',
        'Keep conductor, frequency, detector and load together. Check background and channel before matching converter rates.',
      ],
      clues: [
        {
          clue: ['跟随开关频率', 'Tracks switcher'],
          cause: [
            '开关脉动电流在输入网络阻抗上形成差模噪声。',
            'Pulsed input current through network impedance can create differential noise.',
          ],
          change: [
            '若分离测量支持差模，先评估一个输入差模滤波方案，并检查阻尼。',
            'If mode separation supports differential noise, evaluate one input filter and its damping.',
          ],
          check: [
            '同负载重测各受测导体的准峰值和平均值，同时检查输入振荡与启动。',
            'Remeasure both detectors on applicable conductors at the same load. Check startup and oscillation.',
          ],
        },
        {
          clue: ['只在轻载', 'Light load'],
          cause: [
            '轻载时跳脉冲或成组工作会改变频谱与检波读数。',
            'Pulse skipping or burst operation at light load can change the spectrum and detector reading.',
          ],
          change: [
            '核对控制器模式日志，在样板比较一个厂家支持的轻载控制设置。',
            'Confirm controller mode and compare one supported light-load setting on a prototype.',
          ],
          check: [
            '保留真实待机模式，复测多个负载点和待机功耗，避免把峰移到邻频。',
            'Retest standby and several loads. Check standby power and adjacent peaks.',
          ],
        },
      ],
    },
    {
      pin: 'ce-eut',
      name: ['共模偏高', 'Common'],
      question: ['噪声是不是沿整条电源线一起流动？', 'Is the whole cable carrying the noise?'],
      evidence: [
        '对照线束共模电流和端子谱。两条线读数接近也不足以单独判为共模。',
        'Compare bundle current with terminal spectra. Similar magnitudes on both lines alone do not prove common mode.',
      ],
      clues: [
        {
          clue: ['外接线同步', 'External lead'],
          cause: [
            '一条接口线可能把高频电流带出，再经供电路径返回。',
            'A peripheral cable may carry RF out and close a loop through the supply.',
          ],
          change: [
            '保留规定附件，先在产品接口验证一处既有屏蔽层的端接改善。',
            'Keep specified accessories and improve one intended shield termination at the product interface.',
          ],
          check: [
            '核对线束电流、两线端子结果和接口功能，再查辐射发射。',
            'Check cable current, both terminal results and interface operation, then RE.',
          ],
        },
        {
          clue: ['电源模块同步', 'Power module'],
          cause: [
            '开关节点经寄生电容把共模电流耦合到机壳或次级。',
            'A switching node can drive displacement current to chassis or secondary.',
          ],
          change: [
            '优先评估缩小开关节点铜箔面积的样板，不能凭峰值直接加大跨隔离电容。',
            'Evaluate a smaller switch-node area first. A peak alone does not justify more barrier capacitance.',
          ],
          check: [
            '比较噪声、器件温升、漏电流和绝缘影响。',
            'Check noise, thermal rise, leakage and insulation together.',
          ],
        },
      ],
    },
    {
      pin: 'ce-receiver',
      name: ['检波差异', 'Detector'],
      question: ['为什么峰值预扫越线，复测却不同？', 'Why does a prescan differ from final results?'],
      evidence: [
        '先辨认峰值、准峰值与平均值，再核对相应限值、带宽及观察时段。',
        'Identify peak, quasi-peak and average readings. Verify each limit, bandwidth and observation window.',
      ],
      clues: [
        {
          clue: ['只预扫高', 'Prescan only'],
          cause: [
            '间歇开关会造成短时高峰。不同检波器对重复率和持续时间的响应不同。',
            'Intermittent switching can produce short peaks. Detectors weight repetition and duration differently.',
          ],
          change: [
            '先复核最终检波和完整工作周期。若仅预扫越线，暂不据此改电路。',
            'Verify final detection over the full cycle before changing hardware on a prescan alone.',
          ],
          check: [
            '在最不利频点保留规定检波读数，确认无接收机过载或漏测。',
            'Save required detector readings at worst frequencies. Exclude overload and missed events.',
          ],
        },
        {
          clue: ['平均值也高', 'Average high'],
          cause: [
            '持续工作的电源级可能提供了稳定的周期性骚扰。',
            'A continuously active stage may generate sustained repetitive noise.',
          ],
          change: [
            '确认来源后，只改一处输入滤波器的旁路走线，减少滤波前后耦合。',
            'After localization, separate one filter input/output routing path to reduce bypass coupling.',
          ],
          check: [
            '同一时段比较两种检波结果和全频段余量，复核稳定性。',
            'Compare both detectors and full-band margin over the same window. Verify stability.',
          ],
        },
      ],
    },
    {
      pin: 'ce-wall',
      name: ['复现不稳', 'Variation'],
      question: ['换次布置，峰值为什么变了？', 'Why does a peak vary across setups?'],
      evidence: [
        '对照照片、参考面、线缆长度与折叠、适配器型号和运行周期。',
        'Compare setup photos, planes, cable length and folds, adapter and operating cycle.',
      ],
      clues: [
        {
          clue: ['复原后稳定', 'Setup-dependent'],
          cause: [
            '几何差异改变分布电容和高频回路，读数可能随之改变。',
            'Geometry changes parasitic capacitance and RF paths.',
          ],
          change: [
            '先恢复规定布置并固定记录方法。把布置偏差与产品缺陷分开处理。',
            'Restore the required setup and document it consistently. Separate setup errors from design faults.',
          ],
          check: [
            '重复拆装并按同一检波器复测。不能保留只为降低读数的摆法。',
            'Repeat rebuilding and detector measurements. Never select a setup merely for lower readings.',
          ],
        },
        {
          clue: ['仍随样机变', 'Unit-dependent'],
          cause: [
            '屏蔽接触、滤波器公差或适配器批次可能改变回流。',
            'Shield contacts, filter tolerance or adapter lots may alter return paths.',
          ],
          change: [
            '在允许的同型号部件间每次仅替换一个，定位后验证对应设计公差。',
            'Swap one approved equivalent part at a time, then verify the identified design tolerance.',
          ],
          check: [
            '覆盖代表样机和最不利附件，核对共模电流、端子电压和漏电流。',
            'Cover representative units and worst accessories. Recheck common current, port voltage and leakage.',
          ],
        },
      ],
    },
  ],
  harmonics: [
    {
      pin: 'ce-receiver',
      name: ['低次偏高', 'Low orders'],
      question: ['三次、五次为什么一起上升？', 'Why did the third and fifth rise together?'],
      evidence: [
        '对齐电压和电流波形。核对分类、功率口径、额定工况及超限次数。',
        'Align voltage and current. Check class, power basis, operating state and affected orders.',
      ],
      clues: [
        {
          clue: ['峰顶集中取电', 'Narrow peaks'],
          cause: [
            '整流储能结构在接近电压峰值时集中充电，电流偏离正弦。',
            'A rectifier and reservoir may concentrate charge near voltage peaks, distorting current.',
          ],
          change: [
            '若前端没有电流整形，评估一款匹配功率与隔离要求的校正前端样板。',
            'If current shaping is absent, compare one correction stage suited to the power and isolation requirements.',
          ],
          check: [
            '按次数比较绝对电流和余量，再查效率、浪涌电流、温升与 CE。',
            'Compare current and margin per order. Recheck efficiency, inrush, heating and CE.',
          ],
        },
        {
          clue: ['过零有缺口', 'Zero-cross gap'],
          cause: [
            '有源校正的电流采样偏置或补偿可能使过零段未跟上参考。',
            'Sensing offset or compensation in active correction may distort zero crossings.',
          ],
          change: [
            '先确认零点和量程，再只校正一个采样偏差，保留过流保护。',
            'Verify zero and span, then correct a single sensing offset without weakening overcurrent protection.',
          ],
          check: [
            '复核正负半周、各次谐波和负载突变稳定性。',
            'Recheck both half cycles, individual orders and step-load stability.',
          ],
        },
      ],
    },
    {
      pin: 'ce-eut',
      name: ['负载相关', 'Load'],
      question: ['为什么满载正常，轻载反而突出？', 'Why is a light load more troublesome?'],
      evidence: [
        '分别保留待机、典型和额定工况的输入功率、控制模式和各次电流。',
        'Compare input power, controller state and order currents at standby, normal and rated load.',
      ],
      clues: [
        {
          clue: ['轻载跳脉冲', 'Burst mode'],
          cause: [
            '节能控制会把电流分成几簇，改变谐波分布。',
            'Economy modes can cluster current pulses and alter the distribution.',
          ],
          change: [
            '样机上验证一个允许的模式切换条件，不能用增加假负载来掩盖。',
            'Test one supported transition condition. Avoid dummy loading to hide the effect.',
          ],
          check: [
            '复测真实轻载点和临界负载，检查待机功耗与可闻噪声。',
            'Retest real light loads and boundaries. Check idle power and audible noise.',
          ],
        },
        {
          clue: ['重载出现削顶', 'Clipping'],
          cause: [
            '电流环、采样量程或磁件可能在大功率时到达边界。',
            'A current loop, sensor or magnetic part may approach its range at high power.',
          ],
          change: [
            '先分辨是仪表削顶还是样机限幅。若磁件裕量不足，评估一款匹配的替代件。',
            'Separate instrument clipping from product limiting. If magnetic headroom is low, evaluate one suitable alternative.',
          ],
          check: [
            '比较最高正常负载的波形、温升和保护动作，保持额定输出。',
            'Compare waveform, temperature and protection at maximum normal load while maintaining rated output.',
          ],
        },
      ],
    },
    {
      pin: 'ce-source',
      name: ['偶次突出', 'Even orders'],
      question: ['正负半周为何不对称？', 'Why do the two half cycles differ?'],
      evidence: [
        '先看源电压和电流的正负半周，排除传感器零漂和截取窗口错误。',
        'Compare supply voltage and current half cycles. Exclude sensor offset and window errors.',
      ],
      clues: [
        {
          clue: ['源电压已偏', 'Source skew'],
          cause: [
            '供电本身不对称会改变整流器两次导通的起点。',
            'An asymmetric source shifts rectifier conduction timing.',
          ],
          change: [
            '先恢复合格电源与测量链，同一设备复测，保留原始异常记录。',
            'Restore a qualified supply and measurement chain. Retest the same unit and keep the baseline.',
          ],
          check: [
            '检查源波形与偶次分量是否同时恢复，仍异常再查设备。',
            'See if supply symmetry and even orders recover together before investigating the device.',
          ],
        },
        {
          clue: ['只有电流偏', 'Current skew'],
          cause: [
            '整流通道差异或控制偏置让两个半周传递的电荷不同。',
            'Unequal rectifier paths or control offsets can unbalance charge across half cycles.',
          ],
          change: [
            '确认影响路径后，只处理一处采样零点或整流通道不一致。',
            'Isolate the path and correct one sensing offset or rectifier mismatch.',
          ],
          check: [
            '比较半周电荷、偶次电流、直流偏置和热分布。',
            'Compare half-cycle charge, even orders, DC bias and heat distribution.',
          ],
        },
      ],
    },
    {
      pin: 'ce-receiver',
      name: ['判定疑问', 'Verdict'],
      question: ['功率因数不错，为什么单次还越线？', 'Can good power factor coexist with a high order?'],
      evidence: [
        '查清显示的是功率因数、总畸变还是单次电流，以及限值按绝对量还是单位功率给出。',
        'Check power factor, total distortion and individual currents. Identify absolute versus power-normalized limits.',
      ],
      clues: [
        {
          clue: ['换口径后不同', 'Units differ'],
          cause: [
            '分类、单位或功率基准错位会导致比较对象不同。',
            'Class, units or power basis can invalidate a comparison.',
          ],
          change: [
            '先核准适用文件和仪表设置，用同一原始数据独立复算。',
            'Confirm applicable rules and analyzer settings. Recalculate from the same data independently.',
          ],
          check: [
            '保存逐次结果、功率基准和版本号，核对边界工况。',
            'Keep results by order, power basis and edition. Check boundary conditions.',
          ],
        },
        {
          clue: ['同次反复越线', 'Repeat excess'],
          cause: [
            '总量改善时，个别频率分量仍可能集中。',
            'Improved aggregate behavior can hide a persistent component.',
          ],
          change: [
            '对照该次数与电流环误差，只验证一项已分析稳定性的整形调整。',
            'Relate that order to tracking error. Trial one stability-reviewed current-shaping adjustment.',
          ],
          check: [
            '复核所有受限次数和工作点，确认没有新超限或控制振荡。',
            'Recheck all required orders and loads for new excesses or oscillation.',
          ],
        },
      ],
    },
  ],
  flicker: [
    {
      pin: 'ce-eut',
      name: ['启动跌落', 'Start'],
      question: ['电机一启动，供电点就明显下陷？', 'Does starting the motor cause a deep step?'],
      evidence: [
        '对齐启动命令、输入电流和供电点电压，先查参考阻抗和源容量。',
        'Align start command, input current and node voltage. Check reference impedance and source capacity.',
      ],
      clues: [
        {
          clue: ['仅首次明显', 'First start'],
          cause: [
            '冷启动时大电容集中充电，输入电流的突变造成较大压降。',
            'A cold reservoir charges rapidly, causing a large voltage step.',
          ],
          change: [
            '评估一个经额定和安全校核的预充或软启动方案，保留原工作负载。',
            'Evaluate one rated and safety-reviewed precharge or soft-start design with the same load.',
          ],
          check: [
            '比较冷、热启动的最大变化、启动时间和器件温升。',
            'Compare maximum change, start delay and temperature at cold and hot starts.',
          ],
        },
        {
          clue: ['每次启动都大', 'Every start'],
          cause: [
            '电机启动转矩或多个支路同时启动会形成重复负载阶跃。',
            'Motor torque demand or simultaneous branches can repeat a large load step.',
          ],
          change: [
            '若功能时序允许，验证非关键支路错时启动，保留关键功能响应。',
            'Where timing allows, stagger one noncritical branch while preserving critical response.',
          ],
          check: [
            '覆盖连续启停、最重负载和异常复电，确认没有延误关键输出。',
            'Check repeated starts, maximum load and restoration without delaying essential outputs.',
          ],
        },
      ],
    },
    {
      pin: 'ce-receiver',
      name: ['短期偏高', 'Short term'],
      question: ['启动变化不大，短期闪烁却高？', 'Why high short-term flicker without a large start?'],
      evidence: [
        '把电压变化与加热、压缩机或泵的启停时间对齐，分别看变化深度与重复节奏。',
        'Correlate changes with heater, compressor or pump activity. Check both depth and repetition.',
      ],
      clues: [
        {
          clue: ['固定周期', 'Periodic'],
          cause: [
            '成组调功反复产生电流阶跃，节奏可能落在较敏感范围。',
            'Burst control can produce repetitive current steps in a sensitive range.',
          ],
          change: [
            '在热控与安全允许范围内，试一种减小单次功率阶跃的分级控制。',
            'If thermal and safety controls permit, evaluate one staged scheme with smaller steps.',
          ],
          check: [
            '按规定窗口复测短期指标、温控误差、谐波及开关噪声。',
            'Recheck short-term severity, control error, harmonics and switching noise.',
          ],
        },
        {
          clue: ['忽快忽慢', 'Irregular'],
          cause: [
            '反馈在控制边界附近徘徊，可能频繁切换负载。',
            'A loop hovering near a control boundary may repeatedly switch a load.',
          ],
          change: [
            '若日志证实反复切换，只在开发机验证一处控制回差，保留独立安全限制。',
            'If logs confirm chatter, trial one hysteresis change on a development unit. Keep independent safety limits.',
          ],
          check: [
            '覆盖边界工况，检查动作次数、温度或流量偏差及报警响应。',
            'Check boundary conditions, switching count, temperature or flow error and alarms.',
          ],
        },
      ],
    },
    {
      pin: 'ce-source',
      name: ['长周期', 'Long cycle'],
      question: ['短时间看着正常，为什么换时段就变？', 'Why does another observation period differ?'],
      evidence: [
        '记录完整运行周期与每段负载，核对短期和长期指标取得方式。',
        'Log a complete operating cycle. Verify how each short- and long-term measure was obtained.',
      ],
      clues: [
        {
          clue: ['维护循环出现', 'Service cycle'],
          cause: [
            '自动加热、清洗或补电让少数观察段的变化集中。',
            'Heating, cleaning or recharging can concentrate disturbance in a few windows.',
          ],
          change: [
            '若动作允许分段，只分配该支路的启动节奏，保持完整功能与规定能量。',
            'If permitted, stage that branch while retaining full function and required energy.',
          ],
          check: [
            '按适用观察周期复测，确保偶发高负载仍被纳入。',
            'Remeasure over the applicable cycle including occasional high loads.',
          ],
        },
        {
          clue: ['背景也波动', 'Unstable source'],
          cause: [
            '供电变化可能来自源或同网负载，和样机动作无关。',
            'Drift may originate in the source or another load rather than the product.',
          ],
          change: [
            '先由实验室确认源和参考网络，修复背景问题后原配置复测。',
            'Have the lab verify source and reference network, then repeat the original configuration.',
          ],
          check: [
            '保存背景记录与样机工作记录，重新核对长期结果的有效性。',
            'Retain baseline and operating logs. Recheck long-term measurement validity.',
          ],
        },
      ],
    },
    {
      pin: 'ce-receiver',
      name: ['屏幕闪动', 'Screen'],
      question: ['主机屏闪就是电压闪烁不合格吗？', 'Does a flickering screen fail the supply test?'],
      evidence: [
        '对比规定观察点的电压、屏幕亮度和背光控制日志。先把供电指标与设备功能分开。',
        'Compare measured node voltage, screen brightness and backlight logs. Separate supply metrics from function.',
      ],
      clues: [
        {
          clue: ['供电点稳定', 'Node stable'],
          cause: [
            '内部背光驱动、显示刷新或供电纹波可能影响本机画面。',
            'Internal ripple, backlight drive or refresh can disturb only the local display.',
          ],
          change: [
            '定位与闪动同步的一级，在样板仅验证该级稳压或控制修正。',
            'Identify the correlated stage and evaluate a single local regulation or timing correction.',
          ],
          check: [
            '复查显示可读性与报警，同时按原方法独立评价电网闪烁。',
            'Check display readability and alarms. Assess supply flicker separately.',
          ],
        },
        {
          clue: ['电压同步变化', 'Node changes'],
          cause: [
            '设备自身阶跃负载和背景扰动都可能导致供电点变化。',
            'The node can respond to product load steps or to an external disturbance.',
          ],
          change: [
            '结合电流先后顺序定位。若来自本机负载，验证一个斜率受控的启动序列。',
            'Use current timing to localize the cause. For an internal load, trial one controlled startup ramp.',
          ],
          check: [
            '同时核对最大和稳态相对变化、闪烁严重度和屏幕表现。',
            'Review maximum and steady relative changes, flicker severity and display behavior.',
          ],
        },
      ],
    },
  ],
};
