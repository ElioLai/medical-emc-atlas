import type { Concept, Principle } from './model';

export const principles: Record<Concept, Principle> = {
  balance: {
    title: ['两根线相加还剩多少？', 'What remains when the pair is added?'],
    formula: 'V_CM = (V₁ + V₂) / 2',
    meaning: ['两根线对同一参考点的电压取平均，得到这一对线的共模电压。', 'The mean of two wire voltages relative to one reference gives the pair’s common-mode voltage.'],
    a: ['理想平衡', 'Balanced'], b: ['一侧衰减', 'Unequal loss'],
    first: ['两路等幅反向，平均电位为零。', 'Equal opposite voltages give zero mean potential.'],
    second: ['橙色一路衰减，绿色共模分量出现。', 'Attenuating the orange path leaves a green common-mode component.'],
    caveat: ['这里只画一对线的瞬时电压。整根线缆还要考虑其余线对、屏蔽层、端接与频率。', 'This illustrates instantaneous voltages on one pair. Other pairs, screening, terminations and frequency also matter.'],
  },
  correction: {
    title: ['同一个系数加了几次？', 'How many times was the factor added?'],
    formula: 'L_port = L_raw + F_AAN + L_cable',
    meaning: ['例中原始读数为 48 dBµV，假设分压系数和线损合计 10 dB。蓝色表示原读数，绿色表示一次修正。', 'The example starts at 48 dBµV and assumes 10 dB combined division factor and loss. Blue shows the raw reading and green shows one correction.'],
    a: ['修正一次', 'Once'], b: ['重复修正', 'Twice'],
    first: ['得到 58 dBµV。原始读数和修正量分开保存。', 'The result is 58 dBµV. Keep raw readings and factors separately.'],
    second: ['软件再次加上 10 dB，误报为 68 dBµV。', 'Applying the same 10 dB again gives an erroneous 68 dBµV.'],
    caveat: ['10 dB 仅为算例。实测使用本机校准数据，另核对衰减器、放大器和仪器内置修正。', 'The 10 dB value is illustrative. Use calibrated factors and account for attenuators, amplifiers and instrument corrections.'],
  },
  rays: {
    formula: 'E = E₁ + E₂',
    title: ['同样两条路径，何时相长？', 'When do the two waves add?'],
    meaning: [
      '接收端把同一频率的电场按相位叠加。示例让两路等强，改变到达时的相位差。',
      'Fields at one frequency add with phase. Compare two equal contributions with different arrival phases.',
    ],
    a: ['同相', 'In phase'],
    b: ['反相', 'Opposite'],
    first: [
      '两路同时到峰顶，合成幅度是单路的两倍。',
      'Both peak together. The sum has twice the amplitude of one path.',
    ],
    second: [
      '一路的峰遇到另一路的谷，理想情况下正好抵消。',
      'A peak meets a trough. Equal and opposite waves cancel ideally.',
    ],
    caveat: [
      '实际反射还受地面、极化、路径损耗和频率影响。改变高度会移动峰谷。',
      'Floor, polarization, loss and frequency matter. A height change moves the peaks and nulls.',
    ],
  },
  wavelength: {
    formula: 'λ = v / f',
    title: ['同一条缝，为什么高频更值得关注？', 'Why does the same seam matter at higher frequency?'],
    meaning: [
      '把蓝线看作沿空间分布的波。传播速度不变时，频率越高，波长越短。',
      'Blue shows a wave in space. At fixed propagation speed a higher frequency means a shorter wavelength.',
    ],
    a: ['原频率', 'Base frequency'],
    b: ['频率加倍', 'Double frequency'],
    first: ['固定长度的接缝只占较短比例（示例约半波长）。', 'The fixed seam spans a smaller fraction (about half a wavelength here).'],
    second: [
      '波长减半。同一条缝占据的波长比例翻倍。',
      'The wavelength halves. The seam spans twice the fraction.',
    ],
    caveat: [
      '示例只比较电长度。接缝是否辐射还要看激励电流、结构与回流。',
      'This compares electrical length. Emission also needs excitation and depends on structure and return.',
    ],
  },
  polar: {
    formula: 'E∥ = E · cos θ',
    title: ['为什么转动天线会改变耦合？', 'Why does rotating an antenna affect coupling?'],
    meaning: [
      '理想线极化接收器主要响应沿自身极化方向的电场。θ 是该方向与入射电场的夹角。',
      'An ideal linearly polarized receiver responds to the aligned field component. θ is the angle between the two directions.',
    ],
    a: ['方向一致', 'Aligned'],
    b: ['互相垂直', 'Crossed'],
    first: ['电场在接收方向上的投影最大。', 'The field has its largest projection on the receiving direction.'],
    second: [
      '理想投影为零。换个方向再测可能得到完全不同的结果。',
      'The ideal projection is zero. A different orientation can give a very different reading.',
    ],
    caveat: [
      '实际线缆、反射和交叉极化都会留下残余响应。',
      'Cables, reflections and cross-polarization can leave residual response.',
    ],
  },
  antenna: {
    formula: 'V_oc ≈ E∥ · hₑ',
    title: ['一段导线如何拾取电场？', 'How does a wire pick up a field?'],
    meaning: [
      '在近似均匀的场里，可用有效高度 hₑ 把沿线方向的场强换算成开路电压。',
      'In a roughly uniform field an effective height hₑ relates the aligned field to the open-circuit voltage.',
    ],
    a: ['短有效长度', 'Shorter'],
    b: ['有效长度加倍', 'Double length'],
    first: [
      '同一电场下，较短的有效长度对应较小的感应电压。',
      'A shorter effective length produces a smaller open-circuit voltage.',
    ],
    second: [
      '理想模型中，有效长度翻倍，感应电压也翻倍。',
      'In this model doubling effective length doubles the voltage.',
    ],
    caveat: [
      '有效高度随频率、阻抗和布置变化。不能把实物线长直接代入，更不能用它推算近场安全距离。',
      'Effective height depends on frequency, loading and layout. Physical length alone cannot predict pickup or a safe distance.',
    ],
  },
  loop: {
    formula: 'Φ = B · A · cos θ',
    title: ['回路面积为什么重要？', 'Why does loop area matter?'],
    meaning: [
      '在均匀磁场下，回路包围的磁通取决于面积 A、磁通密度 B 及磁场与面法线的夹角 θ。',
      'In a uniform field, flux depends on area A, flux density B and angle θ to the loop normal.',
    ],
    a: ['较大回路', 'Wide loop'],
    b: ['面积减半', 'Half the area'],
    first: ['两条线分开，围住的有效面积更大。', 'Separated leads enclose a larger effective area.'],
    second: [
      '方向不变、面积减半，磁通随之减半。',
      'With orientation unchanged, halving area halves linked flux.',
    ],
    caveat: [
      '线路实际可能有多条回流路径。比较的是样机内部设计，正式试验要保持规定布线。',
      'Multiple returns may exist. Compare design variants while preserving the required test cable layout.',
    ],
  },
  cm: {
    formula: 'V_d = V₁ − V₂',
    title: ['一对线一起受扰，什么时候会读错？', 'When does common pickup become an error?'],
    meaning: [
      '差分输入关心两路之差。蓝、橙两路表示同一扰动经过两条路径后的结果。',
      'A differential input responds to the difference. Blue and orange show the same disturbance arriving through two paths.',
    ],
    a: ['两路一致', 'Matched'],
    b: ['一路衰减', 'Imbalanced'],
    first: [
      '两路同相等幅，理想相减后扰动为零。',
      'Equal in-phase disturbances cancel in an ideal subtraction.',
    ],
    second: [
      '一路衰减后，两路相减会留下随时间变化的误差信号。',
      'Attenuating one path leaves a varying differential error.',
    ],
    caveat: [
      '真实输入有共模范围和带宽限制，还可能出现相位差或钳位。',
      'Real inputs have common-mode and bandwidth limits. Phase error and clipping may also matter.',
    ],
  },
  emission: {
    formula: 'V = Z · I',
    title: ['接收机为什么读电压？', 'Why does the receiver read voltage?'],
    meaning: [
      '对某一频率，扰动电流流过测量网络的有效阻抗会形成端口电压。这里保持阻抗不变。',
      'At a given frequency disturbance current develops a voltage across an effective impedance. Here that impedance stays fixed.',
    ],
    a: ['原电流', 'Original'],
    b: ['电流减半', 'Half current'],
    first: [
      '一份电流通过固定阻抗，得到一份电压响应。',
      'A fixed impedance converts the example current into a voltage.',
    ],
    second: [
      '相同频率下电流减半，线性模型中的电压也减半，电压电平约降 6 dB。',
      'Half the current gives half the voltage, about 6 dB lower on a voltage scale.',
    ],
    caveat: [
      '实际网络阻抗随频率而变，还要考虑接收机、线缆和修正量。',
      'Actual impedance varies with frequency. Include receiver, cable and correction factors.',
    ],
  },
  spectrum: {
    formula: 'fₙ = n · f₀',
    title: ['一排等间距的峰从哪里来？', 'Why are the peaks regularly spaced?'],
    meaning: [
      '重复的开关动作会在重复频率及其整数倍形成谱线。切换基频，比较横轴上的位置。',
      'Repetitive switching creates spectral lines at multiples of its repetition rate. Change the base frequency to compare positions.',
    ],
    a: ['原基频', 'Base'],
    b: ['基频加倍', 'Double base'],
    first: [
      '相邻谐波间隔等于基频，峰高取决于波形。',
      'Neighboring orders are one base frequency apart. Shape determines height.',
    ],
    second: [
      '同一阶次移到两倍频率。追踪峰的位置有助于定位时钟或开关源。',
      'The same orders move to twice the frequency. Moving peaks can identify a clock or switcher.',
    ],
    caveat: [
      '示意幅度没有测量单位。宽带噪声、调制边带和谐振不一定满足这种排列。',
      'The illustrative heights carry no units. Broadband noise, sidebands and resonances may not follow this pattern.',
    ],
  },
  charge: {
    formula: 'Q = C · V',
    title: ['同一电压为什么不能说明放电强弱？', 'Why is voltage alone insufficient?'],
    meaning: [
      '储存的电荷量与电容和电压有关。把两件物体看成电容不同、初始电压相同的等效电容。',
      'Stored charge depends on capacitance and voltage. Compare two equivalent capacitors initially at the same voltage.',
    ],
    a: ['原电容', 'Base C'],
    b: ['电容加倍', 'Double C'],
    first: ['在固定电压下，电荷量随电容改变。', 'At fixed voltage the charge changes with capacitance.'],
    second: ['电容增为两倍，初始电荷量也增为两倍。', 'Doubling capacitance doubles the initial charge.'],
    caveat: [
      '电流峰值和波形还取决于放电路径。旁图不改变标准发生器或枪内网络。',
      'Peak current and waveform also depend on the path. This does not change the standard generator network.',
    ],
  },
  discharge: {
    formula: 'E ≈ V / d',
    title: ['缝隙附近为什么容易起弧？', 'Why can a small gap spark?'],
    meaning: [
      '先把小间隙近似为平行电极。在电压不变的简化模型中，间距越小，平均电场越强。',
      'Approximate the gap by parallel electrodes. A smaller separation at fixed voltage gives a larger average field.',
    ],
    a: ['较远', 'Wide gap'],
    b: ['间距减半', 'Half gap'],
    first: [
      '相同电压分布在较长距离上，平均电场较低。',
      'The voltage spans a larger distance, giving a lower average field.',
    ],
    second: ['间距减半，模型中的平均场强变成两倍。', 'Halving the gap doubles the modeled average field.'],
    caveat: [
      '真实击穿还取决于曲率、湿度、表面和接近过程。本图不预测起弧电压。',
      'Curvature, humidity, surface and approach affect breakdown. This does not predict a spark voltage.',
    ],
  },
  decay: {
    formula: 'V(t) = V₀ · exp(−t / RC)',
    title: ['耦合板为什么还要缓慢泄放？', 'Why let a coupling plate discharge gradually?'],
    meaning: [
      '把板与周围的等效电容记为 C。通过电阻 R 泄放时，RC 决定残余电压的衰减时间尺度。',
      'Model the plate and its surroundings as capacitance C. A bleed resistance R sets the RC decay time.',
    ],
    a: ['原时间常数', 'Base RC'],
    b: ['时间常数加倍', 'Double RC'],
    first: [
      '经过一个时间常数，电压约剩初值的 37%。',
      'After one time constant about 37% of the voltage remains.',
    ],
    second: [
      '同一观察时刻，时间常数更长的回路仍保留较高电压。',
      'At the same instant a larger time constant leaves more residual voltage.',
    ],
    caveat: [
      '这是慢速泄放模型，无法描述快速放电前沿。实物泄放器件与接法按规定保持。',
      'This slow model cannot describe the fast edge. Leave the specified bleed network intact.',
    ],
  },
  field: {
    formula: 'Eₜ = Eᵢ + Eᵣ',
    title: ['反射会怎样改变不同位置的场强？', 'How do reflections affect the field at different positions?'],
    meaning: [
      '把入射波与反射波相加。各位置相位关系不同，因此场幅度会在空间出现起伏。',
      'Incident and reflected waves add with different phases across space, creating amplitude variations.',
    ],
    a: ['较强反射', 'Strong echo'],
    b: ['较弱反射', 'Weak echo'],
    first: [
      '反射分量较大，沿空间方向的峰谷明显。',
      'A large reflected component yields pronounced peaks and valleys.',
    ],
    second: ['减少反射后，场幅度的起伏也随之减小。', 'Reducing reflection smooths the field magnitude.'],
    caveat: [
      '示例只含单次反射。均匀域是否合格仍需实际场地校准记录。',
      'Only one reflection is modeled. Check the actual field calibration record.',
    ],
  },
  am: {
    formula: 'u(t) = A [1 + m cos(Ωt)] cos(ωt)',
    title: ['高频信号为什么带着慢节奏？', 'Why can an RF signal carry a slower rhythm?'],
    meaning: [
      '载波快速振荡。调制系数 m 决定包络起伏的深浅，Ω 决定起伏的节奏。',
      'A carrier oscillates rapidly. Modulation index m sets the envelope variation. Ω sets its rate.',
    ],
    a: ['无幅度调制', 'No AM'],
    b: ['加入幅度调制', 'Add AM'],
    first: ['载波幅度恒定，包络是一条水平线。', 'With constant amplitude the envelope is flat.'],
    second: [
      '载波频率不变，峰值却按较慢的节奏起伏。',
      'Carrier frequency stays fixed while peaks follow a slower envelope.',
    ],
    caveat: [
      '图中周期数量和深度为教学选择。注入信号的调制按适用条款选择。',
      'Cycles and depth are illustrative. Choose test modulation from the applicable requirements.',
    ],
  },
  envelope: {
    formula: 'D = t_on / T',
    title: ['同样的载波，为什么时有时无？', 'Why can a carrier arrive in bursts?'],
    meaning: [
      '门控把载波切成一段一段。一个周期 T 内，开启时间所占的比例就是占空比 D。',
      'Gating turns a carrier on and off. Its duty cycle D is the fraction of period T for which it is on.',
    ],
    a: ['短开启', 'Short on'],
    b: ['长开启', 'Long on'],
    first: ['每一段较短，中间留有较长空档。', 'Short bursts leave longer gaps.'],
    second: [
      '延长开启时间，峰值相同但每周期送入的能量可能增大。',
      'More on-time at the same peak can increase energy per cycle.',
    ],
    caveat: [
      '实际近距离无线试验可能采用不同调制。门控示意不覆盖整张频点表。',
      'Wireless tests use different modulations. This illustration cannot represent every row.',
    ],
  },
  current: {
    formula: 'I_rms = √⟨i²⟩',
    title: ['为什么短时取电也会使电流峰很高？', 'Why can a short charging window mean high peaks?'],
    meaning: [
      '让两段脉冲送出相同电荷。时间缩短时峰值必须上升，而有效值还对平方取平均。',
      'Deliver the same charge in two rectangular pulses. A shorter window needs more peak current. RMS weights the squared current.',
    ],
    a: ['宽脉冲', 'Wide pulse'],
    b: ['时间减半', 'Half time'],
    first: [
      '取电分散，峰值较低。两幅图用相同的横纵尺度。',
      'Spreading the charge lowers the peak. Both views use the same scales.',
    ],
    second: [
      '脉冲宽度减半、峰值翻倍，面积不变。固定观察周期内的有效值变为原来的 √2 倍。',
      'Half the width and twice the peak keep the area fixed. Over a fixed period RMS increases by √2.',
    ],
    caveat: [
      '这是等电荷矩形脉冲。若要比较实际输入功率，还要同时考虑电压与相位。',
      'This model fixes charge. Actual power comparisons also require voltage and phase.',
    ],
  },
  harmonic: {
    formula: 'i(t) = I₁ sin(ωt) + I₃ sin(3ωt)',
    title: ['三次谐波怎样改变波形？', 'How does a third harmonic change the wave?'],
    meaning: [
      '保持基波不变，加一项频率为三倍的正弦分量。看波形和右侧次数柱一起变化。',
      'Keep the fundamental fixed and add a sinusoid at three times its frequency. Compare the waveform and bars.',
    ],
    a: ['仅基波', 'Fundamental'],
    b: ['加入三次', 'Add third'],
    first: ['只有一条基波，三次分量为零。', 'There is one fundamental and no third harmonic.'],
    second: [
      '叠加后波形偏离正弦。三次分量增大，基波柱保持原高度。',
      'The waveform distorts. The third-order bar grows while the fundamental stays fixed.',
    ],
    caveat: [
      '图中使用峰值幅度，只画两个分量。限值表需按规定方式取得各次有效值。',
      'This shows peak amplitudes of two components. Use the required RMS method for compliance.',
    ],
  },
  variation: {
    formula: 'ΔU ≈ R · ΔI',
    title: ['同一负载，电压变化为什么不同？', 'Why can the same load cause different voltage changes?'],
    meaning: [
      '先忽略电抗，设电流阶跃相同。等效供电电阻 R 较大时，供电点电压下降得更多。',
      'Neglect reactance and keep the load step fixed. Larger effective supply resistance produces a larger voltage drop.',
    ],
    a: ['原阻抗', 'Base R'],
    b: ['电阻加倍', 'Double R'],
    first: ['切入负载后产生较小的压降。', 'Switching the load on causes a small drop.'],
    second: ['电阻加倍，简化模型中的压降也加倍。', 'Twice the resistance doubles this modeled drop.'],
    caveat: [
      '实际参考网络含电抗，功率因数也有影响。此比较不改变规定的试验阻抗。',
      'Real reference networks include reactance. Power factor matters. Never change the specified test impedance to obtain a result.',
    ],
  },
  duration: {
    formula: 'f = 1 / T',
    title: ['为什么同样深的变化，节奏也重要？', 'Why does repetition matter for equal steps?'],
    meaning: [
      '把单次电压变化的幅值固定，只改变反复出现的时间间隔。闪烁评估还会考虑人的视觉敏感特性。',
      'Hold voltage excursion fixed and change the interval. Flicker evaluation includes aspects of visual sensitivity.',
    ],
    a: ['间隔较长', 'Slower'],
    b: ['间隔减半', 'Faster'],
    first: ['同一观察窗口中只有少量电压变化。', 'Few changes occur in this observation window.'],
    second: [
      '间隔减半，重复频率翻倍，但每次变化深度不变。',
      'Halving the interval doubles repetition rate, keeping depth unchanged.',
    ],
    caveat: [
      '闪烁严重度随频率的关系并非单调。本图不能计算 Pst 或 Plt。',
      'Flicker severity is not monotonic in frequency. This graphic does not calculate Pst or Plt.',
    ],
  },
  clamp: {
    formula: 'vᵣ ≈ v_C + L · di/dt',
    title: ['保护器件动作了，后级为何还有尖峰？', 'Why does residual voltage remain after clamping?'],
    meaning: [
      '快速电流通过连接路径时会产生额外电压。示例把器件钳位电压和连接电感上的电压相加。',
      'Fast current creates extra voltage on the connection. This example adds a lead-inductance term to a clamp voltage.',
    ],
    a: ['较大电感', 'Larger L'],
    b: ['电感减半', 'Half L'],
    first: [
      '相同电流变化率下，连接电感的贡献更大。',
      'The lead contributes more voltage at the same current slew rate.',
    ],
    second: [
      '电感减半，附加电压减半。器件本身的钳位电压仍在。',
      'Halving inductance halves the extra term. The device clamp voltage remains.',
    ],
    caveat: [
      '真实应力还取决于浪涌源、器件动态特性和回流。旁图不提供器件选型值。',
      'Actual stress depends on source, device dynamics and return. The graph is not a component rating.',
    ],
  },
  energy: {
    formula: 'E_abs = ∫ v(t) · i(t) dt',
    title: ['峰值相同就代表应力相同吗？', 'Do equal peaks imply equal stress?'],
    meaning: [
      '用器件两端的瞬时电压乘以流过它的电流得到功率。功率曲线下的面积对应吸收能量。',
      "Multiply a device's instantaneous voltage and current to get power. The area under the power curve represents absorbed energy.",
    ],
    a: ['较短', 'Shorter'],
    b: ['时长加倍', 'Double duration'],
    first: ['峰值功率相同，较短的波形面积更小。', 'At the same peak, a shorter pulse has less area.'],
    second: [
      '功率波形只在时间轴拉长一倍，面积也翻倍。',
      'Stretching the same power profile to twice its duration doubles the area.',
    ],
    caveat: [
      '不能将发生器的开路电压峰值与短路电流峰值直接相乘来计算器件实际能量。',
      'Do not multiply generator open-circuit and short-circuit peaks to estimate actual device energy.',
    ],
  },
  dip: {
    formula: 'r = Uᵣ / Uₜ',
    title: ['剩余电压和下降幅度是一回事吗？', 'Residual voltage or depth of dip?'],
    meaning: [
      'Uₜ 是事件前的试验电压，Uᵣ 表示事件期间的剩余有效值。按基准比例看包络。',
      'Uₜ is the pre-event test voltage. Uᵣ represents residual RMS voltage. Read the envelope relative to the baseline.',
    ],
    a: ['保留一半', 'Half remains'],
    b: ['完全中断', 'Interruption'],
    first: [
      '示例区间内电压幅值减半，仍有输入。',
      'In this example the amplitude halves but the input remains present.',
    ],
    second: [
      '相同时间窗口内输入降为零，维持输出只能依靠其他可用能量。',
      'Input vanishes for the same window. The load must draw energy from elsewhere.',
    ],
    caveat: [
      '这是对比示例。实际剩余量、相位、持续时间及恢复要求需按相应版本逐行看。',
      'Residual voltage, phase, duration and recovery criteria depend on the applicable edition and row.',
    ],
  },
  hold: {
    formula: 'ΔW = C (V₁² − V₂²) / 2',
    title: ['电容里的能量能撑多久？', 'How long can stored energy last?'],
    meaning: [
      '从电压 V₁ 降到最低工作电压 V₂，电容可释放的能量为 ΔW。理想恒功率负载的维持时间约为 ΔW 除以功率。',
      'A capacitor releases ΔW as voltage falls from V₁ to its minimum working level V₂. For a constant-power load the ideal hold-up time is ΔW divided by power.',
    ],
    a: ['原负载', 'Base load'],
    b: ['功率加倍', 'Double load'],
    first: [
      '储能沿时间下降，碰到下限时维持阶段结束。',
      'Stored energy falls until the operating threshold is reached.',
    ],
    second: [
      '起始能量不变，负载功率翻倍，能维持的时间减半。',
      'Doubling power with unchanged usable energy halves hold-up time.',
    ],
    caveat: [
      '示意忽略转换损耗与残余输入。增加储能还涉及浪涌、温升、放电和安全评估。',
      'Losses and residual input are omitted. More storage also affects inrush, temperature, discharge and safety.',
    ],
  },
  induce: {
    formula: 'u = −N · dΦ/dt',
    title: ['相同磁通峰值，感应电压会一样吗？', 'Can equal peak flux induce different voltage?'],
    meaning: [
      'N 是匝数。磁通变化最快时，感应电压幅值最大。磁通到达峰值时，变化率为零。',
      'N is turn count. Voltage magnitude peaks when flux changes fastest. At a flux peak its rate of change is zero.',
    ],
    a: ['原频率', 'Base rate'],
    b: ['频率加倍', 'Double rate'],
    first: [
      '磁通正弦变化，电压与它的峰值错开四分之一周期。',
      'Sinusoidal flux and induced voltage peak a quarter cycle apart.',
    ],
    second: [
      '保持磁通幅度和匝数，频率翻倍使感应电压峰值翻倍。',
      'Double the frequency at fixed flux amplitude and turns. Peak induced voltage doubles.',
    ],
    caveat: [
      '此处表示回路感应，不描述磁传感器饱和或所有器件的直接响应。',
      'This describes loop induction, not saturation or every direct sensor response.',
    ],
  },
  axis: {
    formula: 'Φ = B · A · cos θ',
    title: ['为什么要改变磁场轴向？', 'Why change field axis?'],
    meaning: [
      'θ 是磁场与回路法线的夹角。固定一个假想回路，比较穿过它的磁通。',
      'θ is the angle between field and loop normal. Compare the flux through a fixed loop.',
    ],
    a: ['垂直穿过', 'Normal'],
    b: ['沿回路平面', 'In plane'],
    first: [
      '磁场垂直穿过回路。相同面积下，链接的磁通幅度最大。',
      'The field passes through the loop with maximum linked flux.',
    ],
    second: [
      '磁场平行回路平面。理想均匀场中穿过回路的净磁通为零。',
      'In an ideal uniform field parallel to the loop plane the net flux is zero.',
    ],
    caveat: [
      '设备可能含多个不同方向的回路和磁敏元件。单轴结果不能代表其他轴。',
      'Real products contain multiple loop orientations and magnetic parts. One axis cannot represent all others.',
    ],
  },
  magnetic: {
    formula: 'B(z) ∝ a² / (a² + z²)^(3/2)',
    title: ['离发射环远一点，场会怎样变化？', 'How does the field change along the loop axis?'],
    meaning: [
      '令圆环半径为 a，轴向距离为 z。固定环电流，在空气中比较单匝小环在轴线上的磁通密度。',
      'Take a circular loop of radius a carrying constant current in air. Compare the on-axis flux density at distance z in a quasi-static model.',
    ],
    a: ['靠近圆环', 'Near'],
    b: ['沿轴远离', 'Farther'],
    first: ['靠近圆环中心时，示例点的场较强。', 'The model field is stronger near the loop center.'],
    second: [
      '沿轴远离，磁通密度按曲线下降，不能用固定的每厘米衰减量代替。',
      'On-axis flux density falls nonlinearly with distance.',
    ],
    caveat: [
      '实际环结构、偏轴位置、金属与频率都会改变分布。此图不替代探头校准。',
      'Coil geometry, off-axis position, metal and frequency affect the field. This cannot replace calibration.',
    ],
  },
  demod: {
    formula: 'y ≈ a·x + b·x²',
    title: ['高频干扰怎样变成低频偏差？', 'How can RF become a slow error?'],
    meaning: [
      '非线性输入会产生平方项。对带包络的高频信号取平方，再经过低通，可以留下随包络变化的分量。',
      'A nonlinear input can introduce a square term. Squaring an enveloped carrier and low-pass filtering can leave a slowly varying component.',
    ],
    a: ['线性输入', 'Linear'],
    b: ['含平方项', 'Nonlinear'],
    first: [
      '理想线性通路滤去高频载波后，没有额外低频分量。',
      'Removing the RF carrier after an ideal linear path leaves no extra baseband signal.',
    ],
    second: [
      '平方项产生直流和缓慢起伏的成分，即使高频本身已被滤掉。',
      'The square term leaves a DC shift and a slower variation even after removing the carrier.',
    ],
    caveat: [
      '这是检波机理的一个例子。实际也可能有混叠、饱和或数字链路错误。',
      'Other causes include aliasing, clipping and digital link errors.',
    ],
  },
  return: {
    formula: 'v = L · di/dt',
    title: ['为什么短短一段回路也会有电压？', 'How can a short return develop voltage?'],
    meaning: [
      '同一段回流路径有寄生电感 L。电流变化越快，沿这段路径产生的电压越大。',
      'A return has stray inductance L. The faster its current changes, the larger the voltage across it.',
    ],
    a: ['较缓上升', 'Slower rise'],
    b: ['时间减半', 'Half rise time'],
    first: ['电流缓慢变化时，感应电压较低。', 'A gradual current change develops less voltage.'],
    second: [
      '同样的电流变化在一半时间内完成，示例电压幅值翻倍。',
      'The same current change in half the time doubles the example voltage.',
    ],
    caveat: [
      '地符号不能保证高频等电位。示意只帮助理解路径，不指导另接保护地。',
      'A ground symbol does not guarantee equal RF potential. The drawing is no instruction to change protective earth.',
    ],
  },
  selectivity: {
    formula: 'f₀ = 1 / (2π√(LC))',
    title: ['为什么只有某一段频率容易出问题？', 'Why can susceptibility peak in one band?'],
    meaning: [
      '电感、电容及损耗组成的网络可能产生谐振。比较简化串联回路的电流幅度随频率的变化。',
      'Inductance, capacitance and losses can produce resonance. Compare current magnitude versus frequency for a simple series circuit.',
    ],
    a: ['原电容', 'Base C'],
    b: ['电容变四倍', 'Four times C'],
    first: ['频率接近谐振点时，串联回路电流较大。', 'Current rises near the series resonance.'],
    second: [
      '电感不变，电容变为四倍，理想谐振频率降至一半。',
      'At fixed inductance, four times the capacitance halves the resonance frequency.',
    ],
    caveat: [
      '频点集中也可能来自时钟或输入检波。不要凭一个峰就决定改变元件值。',
      'A clock or detector may also cause a narrow response. A peak alone cannot justify a component change.',
    ],
  },
  coupling: {
    formula: 'i = C · dV/dt',
    title: ['隔着绝缘，怎么还有电流？', 'How can current cross an insulating gap?'],
    meaning: [
      '两个导体间存在分布电容。电位差快速变化时，外部回路会出现位移电流对应的响应。',
      'Separated conductors form a capacitance. A changing voltage drives displacement current through a capacitive path.',
    ],
    a: ['原耦合电容', 'Base C'],
    b: ['电容加倍', 'Double C'],
    first: [
      '保持电压斜率，耦合电流随电容变化。',
      'At fixed voltage slope the coupled current follows capacitance.',
    ],
    second: [
      '电容翻倍，简化模型中的电流也翻倍。',
      'Doubling capacitance doubles current in the simplified model.',
    ],
    caveat: [
      '空间分布、屏蔽和终端阻抗都会影响实际响应。动画没有跨绝缘层的导线。',
      'Geometry, shielding and termination affect real pickup. No wire bridges the insulation.',
    ],
  },
  impulse: {
    formula: 'Q = ∫ i(t) dt',
    title: ['电荷相同，尖峰为什么不同？', 'Why can equal charge give different peaks?'],
    meaning: [
      '观察电流与时间构成的面积。让面积不变，只缩短电流持续时间。',
      'The area under current versus time is charge. Keep that area fixed and shorten the pulse.',
    ],
    a: ['较宽', 'Wider'],
    b: ['宽度减半', 'Half width'],
    first: [
      '相同电荷在较长时间内释放，峰值较低。',
      'The same charge spreads over a longer interval with a lower peak.',
    ],
    second: [
      '波形按时间压缩到一半、幅度翻倍，转移电荷不变。',
      'Halving duration and doubling amplitude leaves total charge unchanged.',
    ],
    caveat: [
      '教学脉冲不是发生器校准波形，无法由面积推断实际安全裕量。',
      'The example is not a calibration waveform. Area alone cannot predict safety margin.',
    ],
  },
  paths: {
    title: ['把两根线一起套进电流探头，会看到什么？', 'What does a probe around both wires see?'],
    formula: 'IΣ = I₁ + I₂ = 2I_CM',
    meaning: [
      '把两根线从设备流向电源的方向都定义为正。在这个双线模型里，共模电流取两路电流之和的一半。只包住这两根线的理想探头响应它们的代数和。',
      'Take the direction from device to source as positive on both conductors. In this two-wire model the common-mode current is half their sum. An ideal probe enclosing just these two wires responds to the algebraic sum.',
    ],
    a: ['等幅反向', 'Opposite'],
    b: ['等幅同向', 'Same direction'],
    first: [
      '两根线上的电流等大反向，产生的磁通抵消。探头读数接近零，每根线上仍有电流。',
      'Equal, opposite currents cancel in the probe. A near-zero result can coexist with current in each wire.',
    ],
    second: [
      '两根线上的电流同向，磁通相加。回流经过探头以外的其他路径。',
      'Currents in the same direction add in the probe. Their return lies outside the probe.',
    ],
    caveat: [
      '这里只比较某一瞬间两种理想情况。真实线缆可能有屏蔽层和其他导体。探头包住哪些导体会改变读数，诊断结果不能代替端子电压测量。',
      'These are two ideal snapshots. A real cable may include shields and other conductors. The result depends on which conductors the probe encloses. It cannot replace a terminal voltage measurement.',
    ],
  },
  terminal: {
    title: ['两端一起升高，端子间的电压会变吗？', 'What if both terminal potentials rise together?'],
    formula: 'ΔV₁₂ = ΔV₁ − ΔV₂',
    meaning: [
      '把同一个参考点看成零点。端子之间的电压变化是两端电位变化之差。两端相对于参考点的变化还会影响它们各自对地的应力。',
      'Use one common reference. The change in voltage across the pair is the difference between the two potential changes. Each terminal can also see stress relative to earth.',
    ],
    a: ['一端升高', 'One end rises'],
    b: ['两端同升', 'Both rise'],
    first: [
      '一端升高，另一端不变。跨在两端之间的电路看到了完整的差值。',
      'One end rises while the other stays fixed. The circuit across the pair sees the whole difference.',
    ],
    second: [
      '两端等量升高，端子间的差值不变。两端各自相对参考点的电位都发生了变化。',
      'Equal rises leave the voltage across the pair unchanged. Both potentials have shifted relative to the reference.',
    ],
    caveat: [
      '图中只比较电位变化，用来理解受力位置。实际线对地施加未必使两端等量升高。耦合方式、网络和接线按适用方法核对。',
      'This compares potential changes only. A real line-to-earth test need not raise both terminals equally. Check coupling, networks and wiring against the applicable method.',
    ],
  },
  detector: {
    title: ['相同峰值的脉冲，读数会一样吗？', 'Can equal peaks give different readings?'],
    formula: 'A_avg = A_peak · τ / T',
    meaning: [
      '把接收机包络简化为重复的矩形脉冲。峰值取最高点。图中的算术平均值等于峰值乘以占空比，τ 是脉冲宽度，T 是周期。',
      'Approximate the envelope by repeated rectangular pulses. Peak is the maximum. Here the arithmetic mean is peak times duty cycle, with pulse width τ and period T.',
    ],
    a: ['脉冲稀疏', 'Sparse'],
    b: ['脉冲密集', 'Frequent'],
    first: [
      '橙色虚线为算术平均。脉冲之间停顿很长，平均值远低于峰值。',
      'The dashed orange line shows the arithmetic mean. Long gaps keep it well below the peak.',
    ],
    second: [
      '高度和宽度不变，单位时间内的脉冲数量加倍。平均值随之加倍，峰值保持不变。',
      'Double the number of pulses in the same time without changing width or height. The mean doubles while the peak stays unchanged.',
    ],
    caveat: [
      '这是包络的算术示例。准峰值还涉及检波器的充放电及加权特性。实际读数要用规定的带宽、检波器和测量时间分别核对。',
      'This is an envelope example. Quasi-peak also depends on detector charge, discharge and weighting. Check actual readings using the required bandwidth, detector and measurement time.',
    ],
  },
};
