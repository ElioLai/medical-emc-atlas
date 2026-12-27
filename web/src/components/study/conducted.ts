import type { Cases } from './model';

export const conducted: Record<'surge' | 'cs' | 'dips', Cases> = {
  surge: [
    {
      pin: 'ci-generator',
      name: ['停机', 'Shutdown'],
      question: ['冲击后断电，先看保护还是损伤？', 'After shutdown, protection or damage?'],
      evidence: [
        '记录施加组合、极性、相位和负载。若有异常发热、异味或损伤迹象，停止试验并由合格人员评估。',
        'Record pair, polarity, phase and load. Stop for overheating, odor or suspected damage pending qualified review.',
      ],
      clues: [
        {
          clue: ['保护锁定', 'Protection latch'],
          cause: [
            '过压或过流保护可能先于控制器停机，外观像掉电。',
            'A protection latch may shut power off before the controller can respond.',
          ],
          change: [
            '先从已有记录核对触发条件。仅在确认无损后评估入口保护配合，保留安全门限。',
            'Review existing trip logs. After damage is ruled out, assess coordination at the inlet with safety limits intact.',
          ],
          check: [
            '安全放行后核对触发记录、恢复方式、报警与功能，不能靠旁路保护验证。',
            'After clearance, verify trips, recovery, alarms and function with protection intact.',
          ],
        },
        {
          clue: ['疑似损伤', 'Damage signs'],
          cause: [
            '保护元件、保险或后级可能超出承受范围，重复冲击会扩大损伤。',
            'Protection, fuse or downstream parts may be overstressed. Repetition may worsen damage.',
          ],
          change: [
            '隔离故障样机，做失效分析并核对器件应力与安全设计。不要加大保险额定值试过关。',
            'Quarantine the unit for failure and safety analysis. Do not up-rate a fuse to pass.',
          ],
          check: [
            '经安全评审后用合格样件验证改动。复核绝缘、漏电流、温升和受影响项目。',
            'Use a cleared specimen after safety review. Verify insulation, leakage, heating and affected tests.',
          ],
        },
      ],
    },
    {
      pin: 'ci-cdn',
      name: ['线间异常', 'Line pair'],
      question: ['为什么线间施加时更容易出错？', 'Why is line-to-line exposure worse?'],
      evidence: [
        '按线对归类结果。把入口保护记录、母线变化与功能中断时间放在一起。',
        'Group by coupling pair. Correlate inlet protection behavior, bus changes and functional outage.',
      ],
      clues: [
        {
          clue: ['后级仍过压', 'Residual peak'],
          cause: [
            '器件动态钳位与连接电感可能使后级承受较高残压。',
            'Dynamic clamping and lead inductance can leave excessive downstream stress.',
          ],
          change: [
            '在已核准的设计样板上先缩短原有保护支路回路，保持器件和安全间距。',
            'On a reviewed prototype, shorten the existing protection loop without changing parts or safety spacing.',
          ],
          check: [
            '由实验室对照残压、器件应力与功能，再查热和耐久影响。',
            'Have the lab compare residual voltage, stress and function. Review heating and endurance.',
          ],
        },
        {
          clue: ['母线短时跌落', 'Bus dip'],
          cause: [
            '保护动作或供电控制暂时关断可能使母线能量不足。',
            'A protective trip or temporary converter shutdown can deplete the DC bus.',
          ],
          change: [
            '先核对关断先后顺序，再评估后级保持时间或控制恢复中的一项。',
            'Establish shutdown sequence first, then evaluate one hold-up or recovery change.',
          ],
          check: [
            '同一线对和负载复核最小工作电压、停机时间、启动和报警。',
            'Repeat at the same pair and load. Check minimum voltage, outage, restart and alarms.',
          ],
        },
      ],
    },
    {
      pin: 'ci-grp',
      name: ['对地异常', 'To earth'],
      question: ['为什么一换到对地组合就复位？', 'Why reset with earth coupling?'],
      evidence: [
        '核实适用的接地结构和接线记录。比较接口错误、主控复位源与实际输出。',
        'Confirm applicable grounding and connections. Compare port errors, reset sources and output.',
      ],
      clues: [
        {
          clue: ['接口先掉线', 'Port first'],
          cause: [
            '共模冲击可能经隔离寄生电容进入通信端，产生瞬态参考偏移。',
            'Common stress may cross parasitic capacitance and shift a port reference.',
          ],
          change: [
            '在满足隔离要求的样板上，评估接口保护支路的一处回流布局。',
            'Evaluate one port-protection return layout on a prototype that preserves isolation.',
          ],
          check: [
            '复查通信中断、漏电流、绝缘和其他外接端口。',
            'Recheck outage, leakage, insulation and other attached ports.',
          ],
        },
        {
          clue: ['主控先复位', 'Reset first'],
          cause: [
            '共用回流路径的瞬态压降可能影响低压域或外部复位线。',
            'A shared return can shift the low-voltage reference or reset input.',
          ],
          change: [
            '确认最先受扰的是复位链后，验证该低压信号的一处隔离布线改进。',
            'If reset is first, evaluate one routing separation change in the low-voltage domain.',
          ],
          check: [
            '核对复位标志、供电及受影响功能，不改变保护地和试验网络。',
            'Check reset flags, supply and affected functions with earth and test network unchanged.',
          ],
        },
      ],
    },
    {
      pin: 'ci-eut',
      name: ['偶发', 'Variable'],
      question: ['为什么换极性或相位就不一样？', 'Why does polarity or phase matter?'],
      evidence: [
        '对照实际施加记录、负载时序和事前状态，不把所有冲击合并统计。',
        'Align application logs, load timing and pre-event state. Separate individual impulses.',
      ],
      clues: [
        {
          clue: ['只某一极性', 'Polarity'],
          cause: [
            '整流或保护路径不对称，可能使两个方向的残压不同。',
            'Asymmetric rectification or protection may produce unequal residual stress.',
          ],
          change: [
            '核对器件方向和额定数据，在审核样机只调整已确认不匹配的保护支路。',
            'Check orientation and ratings. Change only the confirmed mismatch in a reviewed prototype.',
          ],
          check: [
            '复核适用极性与相位组合，检查反向应力和热分布。',
            'Recheck applicable polarity and phase combinations, reverse stress and heating.',
          ],
        },
        {
          clue: ['随工况改变', 'Load phase'],
          cause: [
            '冲击与充电、输出切换或高负载重合时，器件原有应力也不同。',
            'A coincidence with charging or load switching changes pre-existing stress.',
          ],
          change: [
            '用记录确认临界工况，针对裕量不足的一级验证一个额定匹配方案。',
            'Identify the critical state from logs and evaluate one higher-margin design at that stage.',
          ],
          check: [
            '经安全确认后覆盖原工况和其他适用组合，核对累计影响。',
            'After clearance, cover the critical and other applicable combinations and review cumulative effects.',
          ],
        },
      ],
    },
  ],
  cs: [
    {
      pin: 'ci-cdn',
      name: ['窄带异常', 'Band'],
      question: ['只在一个窄频段读数失真？', 'Why does one narrow band distort the reading?'],
      evidence: [
        '先核对校准、注入方式、端接和线缆配置。记录受扰通道、频率及干扰前后的原始值。',
        'Verify calibration, injection, termination and cable setup. Log affected channel, frequency and raw data.',
      ],
      clues: [
        {
          clue: ['单路先偏', 'One channel'],
          cause: [
            '一对输入阻抗失配可将共模射频转成差模电压。',
            'Mismatch in paired inputs can convert common-mode RF to differential voltage.',
          ],
          change: [
            '核对源阻抗和保护寄生，先在样板验证一处输入对称性改进。',
            'Check source impedance and protection parasitics. Improve one input balance issue on a prototype.',
          ],
          check: [
            '重测原频点和邻频，比较误差、带宽、精度与报警延迟。',
            'Retest the band and nearby frequencies. Check error, bandwidth, accuracy and alarm latency.',
          ],
        },
        {
          clue: ['多路同步偏', 'Many channels'],
          cause: [
            '共用参考、供电或模拟开关可能把扰动分配到多个通道。',
            'A shared reference, supply or analog switch can distribute the disturbance.',
          ],
          change: [
            '若共用基准先异常，在样板仅改善该基准的本地旁路与回流。',
            'If the shared reference shifts first, improve only its local bypass return.',
          ],
          check: [
            '比较基准稳定度和多通道误差，复核启动及通道间串扰。',
            'Check reference stability, channel errors, startup and crosstalk.',
          ],
        },
      ],
    },
    {
      pin: 'ci-eut',
      name: ['触控误判', 'Touch'],
      question: ['手没碰，按键为何自动触发？', 'Why do untouched keys activate?'],
      evidence: [
        '保存原始触控计数、扫描周期、注入频点和动作日志。用稳定模拟输入排除真实操作。',
        'Save touch counts, scan timing, injection frequency and action logs. Use a controlled input.',
      ],
      clues: [
        {
          clue: ['靠近采样节奏', 'Scan-related'],
          cause: [
            '射频和采样时钟的相对关系可能引起拍频或混叠，使基线摇摆。',
            'Timing between RF and sampling may create beats or aliasing in the baseline.',
          ],
          change: [
            '先核对敏感频率是否随采样设置移动，再评价器件支持的多频采样一致性检查。',
            'Check whether susceptibility tracks sampling settings, then evaluate one supported multi-frequency consistency check.',
          ],
          check: [
            '覆盖全部适用频段，复查灵敏度、漏触和关键按键响应时间。',
            'Retest all applicable bands and check sensitivity, missed input and critical key delay.',
          ],
        },
        {
          clue: ['持续单向漂移', 'Steady shift'],
          cause: [
            '输入保护或放大器可能把射频整流成持续偏差。',
            'Input protection or amplification may rectify RF into a persistent offset.',
          ],
          change: [
            '先核对输入与基准。若问题集中在入口，验证一个符合带宽和安全要求的射频滤波方案。',
            'Compare input and reference. For inlet pickup, trial one RF filter within bandwidth and safety constraints.',
          ],
          check: [
            '对比有无干扰时的基线、有效按键和报警状态，不靠提高触发门限遮盖。',
            'Compare baselines, valid key response and alarms with and without RF. Preserve valid thresholds.',
          ],
        },
      ],
    },
    {
      pin: 'ci-generator',
      name: ['数据中断', 'Link'],
      question: ['干扰停止后链路能否自行恢复？', 'Does the data link recover when RF stops?'],
      evidence: [
        '对齐两端收发日志、接口错误和供电状态，区分受试设备与陪测设备。',
        'Align both endpoints, interface errors and power status. Distinguish the device from auxiliary equipment.',
      ],
      clues: [
        {
          clue: ['受试端先出错', 'Device first'],
          cause: [
            '共模电流可能经端口不平衡进入接收器，造成偶发错误。',
            'Common-mode current can convert at the port and corrupt reception.',
          ],
          change: [
            '先识别转换位置，在产品端验证一处对称走线或屏蔽端接改进。',
            'Locate conversion. Trial one symmetric transition or shield termination change on the product.',
          ],
          check: [
            '比较错误帧、最长数据空档、安全输出和失联报警。',
            'Compare frame errors, longest gap, safe output and link-loss alarm.',
          ],
        },
        {
          clue: ['陪测端先出错', 'Peer first'],
          cause: [
            '辅助设备或监测链也会拾取干扰，可能误判受试设备失效。',
            'The peer or monitor can pick up RF and mimic a device failure.',
          ],
          change: [
            '由实验室核对去耦和辅助设备抗扰能力，恢复规定链路后原样复测。',
            'Have the lab verify decoupling and auxiliary immunity. Repeat in the required configuration.',
          ],
          check: [
            '用独立状态记录证明两端表现，保留原始与复测记录。',
            'Use independent status logs for both ends and keep both trials.',
          ],
        },
      ],
    },
    {
      pin: 'ci-grp',
      name: ['线缆相关', 'Cable'],
      question: ['相近的线缆为什么差别很大？', 'Why do similar cables behave differently?'],
      evidence: [
        '对照型号、屏蔽端接、路由与端口选择。患者耦合线缆要另查适用要求。',
        'Compare model, shield termination, routing and port. Review patient-coupled cables separately.',
      ],
      clues: [
        {
          clue: ['同规格不同件', 'Same model'],
          cause: [
            '屏蔽连续性或端接批差会改变回流和共模电压。',
            'Shield continuity and termination variation can change return current and common voltage.',
          ],
          change: [
            '只替换一个已批准的同规格附件用于定位。若确认批差，验证端接一致性改进。',
            'Compare one approved equivalent accessory. If variation is confirmed, control one termination process.',
          ],
          check: [
            '覆盖代表批次与最不利合规配置，检查电气安全和端口性能。',
            'Cover representative lots and worst permitted configuration. Check safety and port operation.',
          ],
        },
        {
          clue: ['重布置后变化', 'Setup changed'],
          cause: [
            '参考面、耦合器和电缆相对位置会改变高频回路。',
            'Plane, coupling device and cable position affect the RF loop.',
          ],
          change: [
            '先恢复规定位置、端接和校准状态，按照片复现，不额外加地线。',
            'Restore prescribed geometry, termination and calibration from records. Do not add ground leads.',
          ],
          check: [
            '比较布置复现性和敏感频段，再决定是否需要产品改动。',
            'Compare repeatability and affected bands before choosing a product change.',
          ],
        },
      ],
    },
  ],
  dips: [
    {
      pin: 'ci-eut',
      name: ['重启', 'Reset'],
      question: ['电压恢复后，为什么设备从头启动了？', 'Why did the unit boot again after the dip?'],
      evidence: [
        '对齐输入剩余电压、持续时间、负载、启动计数和最低可用电源记录。',
        'Align residual input, duration, load, boot count and minimum usable supply records.',
      ],
      clues: [
        {
          clue: ['掉电时复位', 'During dip'],
          cause: [
            '可用储能低于当前负载需求，低压轨可能先触发欠压保护。',
            'Stored energy may fall short of demand and trip undervoltage protection.',
          ],
          change: [
            '核算保持时间。若只是非关键负载耗能，先评估一种按优先级分配供电的方案。',
            'Estimate hold-up. If nonessential loads dominate, evaluate one reviewed power-priority scheme.',
          ],
          check: [
            '不降低规定性能，覆盖最重工况和各适用暂降组合，检查中断时长与报警。',
            'Keep required performance. Cover maximum load and applicable dips, checking outage and alarms.',
          ],
        },
        {
          clue: ['恢复时复位', 'On recovery'],
          cause: [
            '回电时集中充电或多路同时启动，可能引发第二次低压。',
            'Recharging or simultaneous rail startup may cause a second dip on restoration.',
          ],
          change: [
            '确认回电电流与复位同步后，在开发机验证单一启动时序调整。',
            'If restoration current coincides with reset, evaluate one startup sequencing change.',
          ],
          check: [
            '检查恢复时间、启动冲击、重复复位和关键输出，不只看屏幕点亮。',
            'Check recovery time, inrush, repeated boots and essential outputs beyond display lighting.',
          ],
        },
      ],
    },
    {
      pin: 'ci-generator',
      name: ['后备切换', 'Backup'],
      question: ['有电池为什么仍有短暂中断？', 'Why is there a gap despite a battery?'],
      evidence: [
        '分开记录后备电量、可用状态、切换命令和负载端输出。不要直接假定是容量问题。',
        'Separate charge level, availability, transfer command and load output. Capacity alone is inconclusive.',
      ],
      clues: [
        {
          clue: ['切换命令晚', 'Late transfer'],
          cause: [
            '检测滤波或电源选择时序可能消耗了全部维持时间。',
            'Detection delay or source selection may consume the hold-up window.',
          ],
          change: [
            '先按电源状态记录核算延迟，在合格样板验证一种经过安全评审的切换时序。',
            'Use supply-state logs to budget delay and test one safety-reviewed transfer sequence.',
          ],
          check: [
            '比较切换空档、误切换、报警与返回市电时的连续性。',
            'Check gaps, false transfers, alarms and continuity on mains return.',
          ],
        },
        {
          clue: ['命令及时仍掉压', 'Output sags'],
          cause: [
            '后备路径内阻、放电能力或保护限流可能使带载电压不足。',
            'Transfer resistance, discharge capability or current limiting may depress voltage under load.',
          ],
          change: [
            '在允许配置中比较一组已知健康的后备模块，确认后再评估通路额定裕量。',
            'Compare a qualified known-good backup module. Review path ratings only after isolation.',
          ],
          check: [
            '覆盖计划规定的充电状态与负载边界，核对温度、保护及剩余运行能力。',
            'Cover specified charge states and load extremes. Verify temperature, protection and runtime.',
          ],
        },
      ],
    },
    {
      pin: 'ci-eut',
      name: ['状态丢失', 'State'],
      question: ['恢复后设置还在，输出却不对？', 'Do settings and actual output agree after recovery?'],
      evidence: [
        '记录事件前的配置版本、写入时刻、恢复状态和真实输出，检查报警历史。',
        'Record configuration version, write time, restored state, actual output and alarm history.',
      ],
      clues: [
        {
          clue: ['发生在保存时', 'During save'],
          cause: [
            '掉电可能打断非易失存储更新，留下不完整的记录。',
            'Power loss during a write can leave an incomplete record.',
          ],
          change: [
            '先在软件回放中模拟中断，验证一项完整性校验和可恢复提交机制。',
            'Simulate interruption in software. Evaluate a recoverable commit with integrity checks.',
          ],
          check: [
            '在写入前、中、后覆盖恢复测试，核对版本、输出、错误提示和安全状态。',
            'Test recovery before, during and after writes. Check version, output, indications and safe state.',
          ],
        },
        {
          clue: ['设置完整仍异常', 'State mismatch'],
          cause: [
            '显示使用缓存数据，执行器或控制任务却尚未完成初始化。',
            'Cached settings may display before the control or actuator is ready.',
          ],
          change: [
            '验证一处启动状态确认机制，让界面只报告已确认的实际状态。',
            'Trial a readiness check so displayed status reflects confirmed operation.',
          ],
          check: [
            '比较指令、反馈和输出时序，验证故障提示，避免非预期自动恢复。',
            'Compare command, feedback and output timing. Check warnings and unintended restart.',
          ],
        },
      ],
    },
    {
      pin: 'ci-cdn',
      name: ['多次才异常', 'Repeated'],
      question: ['单次正常，为什么连续出现才出错？', 'Why do repeated events reveal a fault?'],
      evidence: [
        '比较每次事件开始前的电压、温度、充电状态和负载，先检查是否存在损伤。',
        'Compare pre-event voltage, temperature, charge state and load. First rule out damage.',
      ],
      clues: [
        {
          clue: ['能量未恢复', 'Not recharged'],
          cause: [
            '上一次暂降后储能未回到初始值，下一次可用能量更少。',
            'Storage may not fully recharge between dips, leaving less energy next time.',
          ],
          change: [
            '核对原定试验间隔。若条件无误，验证一项符合额定要求的充电管理改动。',
            'Check the planned interval. If correct, evaluate a rated recharge-management change.',
          ],
          check: [
            '保持规定节奏，比较逐次最低电压、能量恢复与充电温升。',
            'Keep the prescribed cadence. Compare minima, recharge and thermal rise for each event.',
          ],
        },
        {
          clue: ['发热或保护动作', 'Heat or trip'],
          cause: ['反复涌入的充电电流可能造成累计热应力。', 'Repeated inrush can accumulate thermal stress.'],
          change: [
            '若过热或保护件异常先停试。经检查后评估限流与保护配合，不能扩大保险额定值代替分析。',
            'Stop for overheating or abnormal protection. Review inrush coordination after inspection. Never up-rate a fuse as a shortcut.',
          ],
          check: [
            '安全放行后复核浪涌电流、温升、重启与安全功能。',
            'After clearance, verify inrush, temperature, restart and safety functions.',
          ],
        },
      ],
    },
  ],
};
