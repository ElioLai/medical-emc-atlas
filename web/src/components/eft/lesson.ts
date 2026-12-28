// Reader order only. The order in the shared apparatus registry stays intact.
export const order = ['ci-generator', 'ci-cdn', 'ci-clamp', 'ci-eut', 'ci-grp'] as const;
export type Part = (typeof order)[number];
export type Depth = 'intro' | 'physics' | 'sources';
export type Route = 'auto' | 'power' | 'signal';
export type Copy = (cn: string, en: string) => string;

export function lesson(t: Copy, id: Part) {
  switch (id) {
    case 'ci-generator':
      return {
        name: t('脉冲群发生器', 'Burst generator'),
        intro: t('开关只断开一次，为什么会有一串脉冲？', 'One switch, many spikes?'),
        story: t(
          '空调风机停转时，控制电机的继电器触点可能像小球落地一样弹跳几次。电流反复通断，就可能在线路上激起一串电压尖峰。',
          'When a relay switches off a fan motor, its contacts can bounce like a dropped ball. As current is interrupted repeatedly, several short voltage spikes can appear on the wiring.',
        ),
        read: t(
          '发生器把这类干扰变成可重复的脉冲群。点图中的 CDN 或耦合夹，沿蓝色箭头看它从哪条线进入设备。',
          'The generator makes this disturbance repeatable. Select the CDN or clamp to trace the blue arrow to the test port.',
        ),
        detail: t(
          '一个尖峰是一个脉冲，短时间内密集出现的多个脉冲构成一群。两群之间还有间歇。动画用一支箭头指路，不逐个画出纳秒脉冲。',
          'A pulse is a single spike. A burst packs many pulses together, then leaves a gap. One arrow traces the route, not individual nanosecond pulses.',
        ),
        physics: t('单个脉冲有多快，一群脉冲有多密？', 'Edge speed or pulse spacing?'),
        cause: t(
          '一个脉冲的上升时间以纳秒计。相邻两峰之间的时间由群内重复频率决定。切换频率，比较同一段 200 μs 里能容纳多少个间隔。',
          'An edge rises in nanoseconds. Pulse spacing depends on the repetition rate within a burst. Change the rate to compare intervals in the same 200 μs window.',
        ),
        formula: '|uL| = L · |di/dt|',
        explain: t(
          '再看尖峰的起因。线圈电感 L 不变时，触点断开越快，电流变化率的绝对值往往越大，线圈上就可能出现越高的电压。实际峰值还受寄生电容和电弧限制。',
          'Where does a spike come from? A faster interruption of coil current gives a larger voltage across an ideal inductor L. Stray capacitance and arcing also shape the peak.',
        ),
        beyond: t(
          '单脉冲的上升沿影响高频成分，群内重复频率决定相邻脉冲的间隔，群周期决定下一群何时开始。例如单个脉冲可以有 5 ns 的上升时间，但仅凭这个时间推不出一秒有多少个脉冲。',
          'The edge shapes the high-frequency content. Intra-burst frequency sets pulse spacing. The burst period sets the time between burst starts. A 5 ns edge alone tells you no pulse count.',
        ),
        sourceTitle: t('怎样读懂 5/50 ns？', 'How to read 5/50 ns'),
        cite: '§3.1.16–3.1.17, §4, §6.2',
        figure: t('图 2、3（IEC 61000-4-4:2012 第 13 页 / GB/T 17626.4—2018 第 6 页）', 'Figs. 2–3 (IEC 61000-4-4:2012 p. 13 / GB/T 17626.4—2018 p. 6)'),
        basis: t(
          '图 2 表示脉冲与脉冲群的关系。图 3 以 50 Ω 负载上的理想单脉冲为例，标称上升时间为 5 ns，半峰宽为 50 ns。',
          'Figure 2 relates pulses to bursts. Figure 3 illustrates an ideal pulse into 50 Ω with a nominal 5 ns rise time and 50 ns width at half peak.',
        ),
        inference: t(
          '比较波形时要使用相同的幅度基准和负载条件。把 50 ns 当作脉冲间隔，会混淆两个量。例如群内重复频率 100 kHz 对应的间隔是 10 μs，为 50 ns 的 200 倍。',
          'Compare waveforms at the same reference levels and load. Treating 50 ns as the pulse spacing confuses two quantities. At 100 kHz the pulse spacing is 10 μs, or 200 times the 50 ns width.',
        ),
      };
    case 'ci-cdn':
      return {
        name: t('电源线耦合网络', 'Power line CDN'),
        intro: t('设备还通着电，脉冲从哪里进来？', 'How do spikes reach a powered device?'),
        story: t(
          '想象耳机里一边放着音乐，一边混入几声短促的爆音。电源线上也能同时带着正常供电电压和额外的快速尖峰。',
          'Think of a few clicks over music in headphones. A similar superposition happens when a power lead carries both the normal supply voltage and fast spikes.',
        ),
        read: t(
          '看发生器和设备之间的小盒子。它把脉冲叠加到受试端的电源线上，同时减小脉冲向供电侧传播。',
          'Follow the small box between the generator and the device. It adds bursts to the power lead while reducing their spread back towards the supply.',
        ),
        detail: t(
          'CDN 是耦合／去耦网络的缩写。蓝色箭头只追踪干扰，供电侧和正常供电电流在主动画中省略。',
          'The box is a coupling/decoupling network (CDN). The animation tracks the disturbance only. The mains source and normal supply current are omitted.',
        ),
        physics: t('同一个网络，为什么能分开两种信号？', 'How does the CDN separate signals?'),
        cause: t(
          '把脉冲看作许多频率成分的叠加。简化电路中，电容把瞬变耦合到受试线，串在供电侧的电感让高频分量较难回到电网。',
          'A pulse contains many frequencies. In a simplified network, a capacitor couples the transient to the test lead. A series inductor impedes high-frequency current towards the mains.',
        ),
        formula: '|XC| = 1/(2πfC)   ·   XL = 2πfL',
        explain: t(
          'f 为频率，C 和 L 分别为电容、电感。对同一组理想元件，频率越高，容抗越小、感抗越大。',
          'For a fixed ideal capacitance C and inductance L, increasing frequency f reduces capacitive reactance and raises inductive reactance.',
        ),
        beyond: t(
          '脉冲的高频成分主要来自陡峭的边沿。这里的 f 指某个频谱分量，不能直接代入群内重复频率代表整个脉冲。实际 CDN 还存在寄生参数和损耗。',
          'Here f is one spectral component. Treating the pulse repetition rate as the only frequency misses the fast edge. A real CDN has parasitics and losses.',
        ),
        sourceTitle: t('电源口如何施加干扰？', 'How is the power port stressed?'),
        cite: '§3.1.7–3.1.8, §6.3',
        figure: t('图 4、5 · 网络与输出校准', 'Figs. 4–5 · Network and calibration'),
        basis: t(
          '基础方法把耦合、去耦和输出校准分开描述。耦合将干扰送到受试电路，去耦限制它影响未参加试验的其他设备。',
          'The method distinguishes coupling, decoupling and output calibration. Coupling transfers the disturbance. Decoupling limits its effect on equipment outside the test.',
        ),
        inference: t(
          '发生器设置值、网络输出端的校准波形、设备内部某个引脚的电压属于三个测量位置，不能直接画等号。',
          'The generator setting, calibrated output waveform and voltage at an internal pin are different quantities at different points.',
        ),
      };
    case 'ci-clamp':
      return {
        name: t('容性耦合夹', 'Capacitive clamp'),
        intro: t('隔着绝缘皮，信号线为什么会受干扰？', 'How can a pulse cross insulation?'),
        story: t(
          '手指隔着玻璃也能让电容屏感知触摸。耦合夹里同样隔着绝缘材料，金属夹板与线芯之间仍然能建立电场。',
          'A capacitive touchscreen senses a finger through glass. The clamp and the wire inside a cable can also interact through the electric field across an insulator.',
        ),
        read: t(
          '先看发生器到夹板的青色同轴线，再看从辅助设备 AE 穿过夹具、接到 EUT 的黑色信号线。蓝色箭头先沿馈线到夹板，再沿受扰信号线指向 EUT。',
          'Follow the teal coax from the generator to the clamp. The black cable runs from the AE through the clamp to the EUT. Blue arrows trace the feed first, then the disturbance on the signal cable.',
        ),
        detail: t(
          '发生器接在靠近 EUT 的夹板端。信号线绝缘层完整，夹板通过电场耦合扰动。这里演示普通信号线，患者耦合电缆须单独判断。',
          'The generator connects to the clamp end nearest the EUT. An electric field couples the pulse through intact insulation. This example uses an ordinary signal cable. Assess patient-coupled leads separately.',
        ),
        physics: t('变化越快，耦合电流为何越大？', 'Why does a faster edge drive more current?'),
        cause: t(
          '把夹板和线芯近似成电容 C。两端电压变化时，导体表面的电荷随之变化。即使没有金属直连，外部回路中仍有瞬态电流。',
          'Model the plate and conductor as a capacitance C. A changing voltage shifts charge on their surfaces. Current flows in the external circuit without direct metal contact.',
        ),
        formula: 'i = C · dV/dt',
        explain: t(
          'V 是夹板与导体之间的电压差。固定 C 时，电压变化率越大，瞬时电流越大。下降沿的电流方向相反。',
          'V is the voltage across the gap. With C fixed, a steeper edge gives a larger instantaneous current. It reverses on the falling edge.',
        ),
        beyond: t(
          '同一电压变化量下，转移电荷 ΔQ = C·ΔV 不随边沿快慢改变。真实夹具沿电缆分布，线径、屏蔽层、位置和端接都会影响耦合，不能把发生器设定电压直接代入求端口电流。',
          'For the same voltage step, ΔQ = C·ΔV is unchanged by edge speed. The real coupling is distributed. Cable geometry, shields and terminations matter. The generator setting alone cannot give port current.',
        ),
        sourceTitle: t('哪些线可以用耦合夹？', 'When does the clamp apply?'),
        cite: '§3.1.5–3.1.6, §6.4',
        figure: t('图 6–8 · 夹具与校准', 'Figs. 6–8 · Clamp and calibration'),
        basis: t(
          '容性耦合夹向受试电路施加共模干扰，无需与导体直接电连接。基础方法给出夹具和校准方法，具体受试端口要回到设备标准核对。',
          'The clamp couples a common-mode disturbance without direct electrical contact. The basic method covers the fixture and calibration. The equipment standard determines the ports in scope.',
        ),
        inference: t(
          '先分清普通信号输入／输出线与患者耦合电缆，再查线长条件和例外。不能凭线缆能放进夹子，就认定该线要直接施加脉冲群。',
          'Distinguish ordinary signal I/O from patient-coupled leads, then check length conditions and exceptions. Fitting inside a clamp does not establish applicability.',
        ),
      };
    case 'ci-eut':
      return {
        name: t('受试设备 EUT', 'Device under test'),
        intro: t('两根线一起受扰，读数一定会变吗？', 'Will two disturbed wires change the reading?'),
        story: t(
          '电梯上行时，两名乘客离地都更高了，身高差却没变。类似地，如果接收器只比较两根线的电压差，两根线一起升高同样多，差值仍然相同。',
          'Two people in a rising lift gain the same height above ground. The difference between them stays fixed. An ideal differential receiver also ignores an equal rise on both wires.',
        ),
        read: t(
          '看箭头到达主机的位置。两根线在设备内走过的路径稍有不同，原本一起变化的干扰就可能变成接收器看得见的差值。',
          'Watch where the arrow reaches the unit. Unequal paths inside it can turn part of that shared change into a difference the receiver sees.',
        ),
        detail: t(
          '以监护仪为例，观察对象可能包括显示波形、读数和报警功能。动画没有计算设备响应，绿灯不能说明通过试验。',
          'For a monitor, relevant observations may include waveforms, readings and alarms. The animation does not simulate performance. A green light cannot establish a pass.',
        ),
        physics: t('共模干扰怎样变成差模误差？', 'How does common mode become a differential error?'),
        cause: t(
          '两线相对参考面的同向变化是共模分量。两路阻抗、寄生电容或传播延迟不一致时，共模激励可能在接收端产生不相等的电压变化。',
          'A shared shift relative to the reference plane is a common-mode component. Unequal impedances, stray capacitances or delays can produce unequal voltages at the receiver.',
        ),
        formula: 'ΔVdiff = ΔV₁ − ΔV₂',
        explain: t(
          '只算干扰造成的变化量。两路变化相等时相减为零，即使每一路相对参考面都出现了尖峰。',
          'Subtract the two disturbance contributions. Equal changes cancel even though each conductor has a spike relative to the reference.',
        ),
        beyond: t(
          '理想接收器只响应差值。实际接收器抑制共模的能力有限，输入也有工作范围。差值为零并不能证明所有电路都不受影响。',
          'Real receivers have finite common-mode rejection and a limited input range. A zero difference in this model does not guarantee immunity.',
        ),
        sourceTitle: t('试验结束后，应该看什么？', 'What determines the outcome?'),
        cite: '§4, §7.3, §9',
        figure: t('图 11、12 · 实验室布置示例', 'Figs. 11–12 · Example setups'),
        basis: t(
          '基础标准说明如何重复施加干扰。医疗设备还要结合适用的并列标准、专用标准和试验计划，评价基本安全与基本性能。',
          'The basic standard describes repeatable exposure. Medical equipment also requires assessment of basic safety and essential performance under the applicable collateral and particular standards and test plan.',
        ),
        inference: t(
          '例如，监护仪屏幕仍亮着，相关报警是否按预期工作还要另查。应对照预先定义的观察量和判据，不能仅凭画面或是否重启判定。',
          'A monitor can remain lit while an alarm is affected. Compare observed functions against predefined criteria. A screen image or restart alone is insufficient.',
        ),
      };
    case 'ci-grp':
      return {
        name: t('接地参考平面', 'Reference plane'),
        intro: t('设备底下有绝缘垫，电流怎么回来？', 'How does current return across an insulator?'),
        story: t(
          '把设备底部和金属板想成电容的两块极板。这就像触控屏的玻璃把手指和电极隔开。电压快速变化时，两边的电荷仍会随电场变化而重新分布。',
          'Picture the underside of the unit and the metal sheet as two capacitor plates. Like the glass of a touchscreen, the support separates the two sides. A fast voltage change still redistributes charge on both.',
        ),
        read: t(
          '沿橙色箭头看，可以找到一条经分布电容、沿参考平面回到发生器的路径。蓝箭头和橙箭头分段演示同一回路，实际回流无需等注入结束。',
          'The orange arrow traces a return via stray capacitance and the plane. The animation separates the two legs for clarity. Return current does not wait for injection to end.',
        ),
        detail: t(
          '穿过支座的虚线代表电场耦合，支座里没有接线。真实设备还可能通过保护地、屏蔽层和其他电缆形成并行回路。',
          'There is no hidden wire through the support. Protective earth, cable shields and other leads can form parallel return paths.',
        ),
        physics: t('为什么支撑高度会影响耦合？', 'Why does support height matter?'),
        cause: t(
          '在平行板近似中，面积、介质不变时，距离越大，电容越小。同一电压变化率下，这条电容支路中的电流也越小。',
          'For ideal parallel plates of fixed area and dielectric, greater separation means less capacitance. With the same voltage slope, that capacitive branch carries less current.',
        ),
        formula: 'C ≈ εA/d    ·    i = C · dV/dt',
        explain: t(
          'ε 为介电常数，A 为有效相对面积，d 为间距。简化模型只描述这一条支路的趋势。',
          'ε is permittivity, A is the effective facing area and d is spacing. This simplified model describes only one branch.',
        ),
        beyond: t(
          '实际回流会在多个路径间分配，还取决于连接电感和几何形状。统一高度有助于减少布置差异，无法保证不同设备的回流阻抗完全相同。',
          'Current divides among paths according to their impedances, including connection inductance. A consistent height improves repeatability without making every return impedance identical.',
        ),
        sourceTitle: t('为什么布置要有共同的参考面？', 'Why specify a common reference plane?'),
        cite: '§3.1.13, §7.3.1',
        figure: t('图 11、12 · 实验室布置示例', 'Figs. 11–12 · Example setups'),
        basis: t(
          '接地参考平面（GRP）为试验提供共同的电位参考。比较不同布置时，要同时检查支撑高度、线缆走向和耦合装置的位置。',
          'The ground reference plane (GRP) provides a common potential reference. Compare support height, cable routing and coupling device position when reviewing layouts.',
        ),
        inference: t(
          '规定几何条件有助于减少寄生耦合的差异。橙色回路是为解释共模电流选取的一条路径，不能据此推断全部回流只经过底板。',
          'Controlled geometry limits variation in stray coupling. The orange guide illustrates one return path. Other paths may carry current too.',
        ),
      };
  }
}
