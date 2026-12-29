import type { Mode, PartId, Insight } from './model';

export const insights: Record<Mode, Partial<Record<PartId, Insight>>> = {
  re: {
    antenna: {
      concept: 'rays',
      ask: ['天线为什么不停地升降？', 'Why does the antenna keep moving?'],
      look: [
        '看直达和反射路径在接收端会合。切换极化后再等一轮扫高。',
        'Watch direct and reflected paths meet. Change polarization and follow another scan.',
      ],
      why: [
        '高度改变两路的路程差，同一频率的合成电场可能变化。',
        'A different height changes path difference and the summed field at a given frequency.',
      ],
      boundary: [
        '记录频率、极化、高度和方位，识别最大值对应的组合。',
        'Log frequency, polarization, height and azimuth together to identify the maximum.',
      ],
      story: [
        '站在空房间里挪动一步，有些音调会忽然变响。监护仪里的开关电流也会产生电磁波。天线既能收到直达波，也能收到经地面反射的波。',
        'Move a step in an empty room and some notes get louder. Switching currents in a monitor also launch waves. The antenna receives a direct wave and one reflected by the floor.',
      ],
    },
    eut: {
      concept: 'spectrum',
      ask: ['开关电源为什么会在高频留下痕迹？', 'Why does switching leave high-frequency traces?'],
      look: [
        '看蓝色波面从设备扩展开。可以想象主板时钟和电源有各自的节拍。',
        'Follow the wave leaving the device. Imagine different clocks and power-switching rates.',
      ],
      why: [
        '周期性尖锐电流包含高次谐波。能否辐射出去还取决于电流路径。',
        'Sharp repetitive current contains harmonics. Its path determines how well it radiates.',
      ],
      boundary: [
        '按可复现的工作模式、负载和附件配置记录发射源。',
        'Record reproducible operating modes, loads and accessories.',
      ],
      story: [
        '把节拍器的声音换成尖锐的敲击，节奏没变，听到的高音却更多了。电源每次快速开关也会产生高频成分。一旦电流绕过大回路或流上外接线，就可能被远处天线收到。',
        'A sharp tap has more high tones than a soft beat at the same tempo. Fast switching edges add high frequencies too. A large current loop or an external cable may let the antenna pick them up.',
      ],
    },
    mast: {
      concept: 'rays',
      ask: ['扫到同一高度，换个频率还会最强吗？', 'Does the same height maximize every frequency?'],
      look: [
        '观察天线随升降塔移动时，直达与反射的路程一起变化。',
        'Both paths change as the antenna rises on the mast.',
      ],
      why: [
        '路程差换算成相位差时还要除以波长。频率不同，最大点可以移动。',
        'Phase depends on path difference relative to wavelength. Changing frequency can move the maximum.',
      ],
      boundary: [
        '扫高范围应按适用场地和方法查证，不能用一个峰的高度替代全段搜索。',
        "Use the applicable site's height range. A single peak height cannot represent the full band.",
      ],
      story: [
        '在空房间播放不同音调，最响的位置可能会移动。同样的路程差，对长波可能只差一小截，对短波却可能正好错开半个周期。一个频点的最佳高度未必适合另一个。',
        'Play different tones in an empty room and the loudest spot can move. The same path difference may be a tiny fraction of one wavelength and half of another. The strongest height can move with frequency.',
      ],
    },
    turntable: {
      concept: 'polar',
      ask: ['为什么要让每一面都转过来？', 'Why rotate every face into view?'],
      look: [
        '选转台，观察外壳方向和天线极化怎样分别变化。',
        'Select the turntable and compare cabinet bearing with antenna polarization.',
      ],
      why: [
        '转台改变辐射源对接收方向的朝向。极化是另一项独立变量，两者都能改变接收分量。',
        'Bearing changes how the source faces the receiver. Polarization independently changes the component received.',
      ],
      boundary: [
        '保留最大读数的方位和极化组合，别把动画运行时间当成测量时间。',
        "Keep the maximum's azimuth and polarization together. Playback time is not measurement time.",
      ],
      story: [
        '把带开孔的灯罩慢慢转一圈，光从某些方向更容易透出来。机壳接缝和电缆出口也会让辐射有方向性。固定天线，转动设备，才能比较各面的差别。',
        'Rotate a lamp with a slotted shade. More light escapes in some directions. Seams and cable exits can also make radiation directional. Turning the device brings each side into view.',
      ],
    },
    absorbers: {
      concept: 'field',
      ask: ['墙上的尖劈为什么不换成平金属？', 'Why line the walls with wedges?'],
      look: [
        '观察墙面与地面差别，再切换高低频模式比较地面处理。',
        'Compare wall and floor treatments and toggle between RE bands.',
      ],
      why: [
        '吸波体削弱额外反射。低频场景仍画出金属地面的反射，高频示例铺设了地面吸波体。',
        'Absorbers reduce stray reflections. The low-band illustration retains a floor bounce. The high-band example adds floor absorption.',
      ],
      boundary: [
        '不同频段的场地验证方法可能不同。用合格场地记录判断，不能凭画面判断。',
        'Site validation may differ by band. Check the actual site records.',
      ],
      story: [
        '录音棚用吸声材料减少回声。这里的尖劈也在减少反射，让接收天线少收到绕墙而来的波。注意低频场景中的金属地面仍是一条反射路径。',
        'Studio panels reduce echoes. Chamber absorbers reduce waves bouncing off the walls. In this lower band, the metal floor still creates a reflected path.',
      ],
    },
    table: {
      concept: 'coupling',
      ask: ['为什么连支撑桌和线缆位置都要记录？', 'Why document the support and cables?'],
      look: [
        '观察支桌如何托住设备，切到落地式看支桌消失。',
        'Watch the support under the device. Switch to floor mounting to remove the table.',
      ],
      why: [
        '设备与周边导体之间存在分布电容，线缆位置也影响辐射条件。',
        'Nearby conductors form stray capacitance. Routing changes the radiating structure.',
      ],
      boundary: [
        '样品形态决定布置。不能移动支桌或线束来避开发射峰。',
        'Mounting determines setup. Keep supports and harnesses in the required positions.',
      ],
      story: [
        '两次测同一台主机，如果一次电缆盘在桌上，一次垂到桌边，天线接收到的信号可能不同。记录支撑和线缆位置，才能在复测时尽量还原这条辐射路径。',
        'The same device can radiate differently with a lead lying on the table or hanging over its edge. Record the support and cable positions to reproduce that path on a retest.',
      ],
    },
  },
  're-hf': {
    turntable: {
      concept: 'polar',
      ask: ['为什么要让每一面都转过来？', 'Why rotate every face into view?'],
      look: [
        '选转台，观察外壳方向和天线极化怎样分别变化。',
        'Select the turntable and compare cabinet bearing with antenna polarization.',
      ],
      why: [
        '转台改变辐射源对接收方向的朝向。极化是另一项独立变量，两者都能改变接收分量。',
        'Bearing changes how the source faces the receiver. Polarization independently changes the component received.',
      ],
      boundary: [
        '保留最大读数的方位和极化组合，别把动画运行时间当成测量时间。',
        "Keep the maximum's azimuth and polarization together. Playback time is not measurement time.",
      ],
      story: [
        '接缝有方向，喇叭也有接收范围。如果数据接口在背面，光盯正面可能看不到最强的发射。把设备转一圈，再比较两种极化。',
        'Both a seam and a horn have directionality. If the high-speed connector is at the back, a front view can miss its strongest emission. Watch a full turn and compare the two polarizations.',
      ],
    },
    absorbers: {
      concept: 'field',
      ask: ['墙上的尖劈为什么不换成平金属？', 'Why line the walls with wedges?'],
      look: [
        '观察墙面与地面差别，再切换高低频模式比较地面处理。',
        'Compare wall and floor treatments and toggle between RE bands.',
      ],
      why: [
        '吸波体削弱额外反射。低频场景仍画出金属地面的反射，高频示例铺设了地面吸波体。',
        'Absorbers reduce stray reflections. The low-band illustration retains a floor bounce. The high-band example adds floor absorption.',
      ],
      boundary: [
        '不同频段的场地验证方法可能不同。用合格场地记录判断，不能凭画面判断。',
        'Site validation may differ by band. Check the actual site records.',
      ],
      story: [
        '把录音棚的墙面换成镜面硬板，回声就会改变。高频示例里地面也铺了吸波体，用来削弱额外反射。切回低频场景，观察地面的区别。',
        'Hard walls change the echoes in a studio. In this upper-band example the floor is lined too, to reduce extra reflections. Switch back to see the exposed floor.',
      ],
    },
    table: {
      concept: 'coupling',
      ask: ['为什么连支撑桌和线缆位置都要记录？', 'Why document the support and cables?'],
      look: [
        '观察支桌如何托住设备，切到落地式看支桌消失。',
        'Watch the support under the device. Switch to floor mounting to remove the table.',
      ],
      why: [
        '设备与周边导体之间存在分布电容，线缆位置也影响辐射条件。',
        'Nearby conductors form stray capacitance. Routing changes the radiating structure.',
      ],
      boundary: [
        '样品形态决定布置。不能移动支桌或线束来避开发射峰。',
        'Mounting determines setup. Keep supports and harnesses in the required positions.',
      ],
      story: [
        '高速线从机壳背面绕到桌边时，它与开孔和接地面的距离会变化。记录线缆走向和设备高度，有助于判断复测时峰值变化是否来自布置。',
        'A fast data lead routed toward the table edge changes its distance from apertures and conductive surfaces. Document routing and device height before interpreting a change in the peak.',
      ],
    },
    antenna: {
      concept: 'wavelength',
      ask: ['同一个外壳，换个频段还一样吗？', 'What changes at a higher frequency?'],
      look: [
        '注意喇叭口与受试设备的大致对准关系，再看转台。',
        'Observe the horn aperture facing the device as the table turns.',
      ],
      why: [
        '电尺寸随频率增大，喇叭的方向性和受测区域覆盖也变得重要。',
        'Electrical size grows with frequency. Horn directivity and coverage matter.',
      ],
      boundary: [
        '核对受测区域、天线指向和测量距离。当前喇叭高度仅代表场景选择。',
        'Check coverage, pointing and distance. The displayed horn height is an example.',
      ],
      story: [
        '拿着手电筒从不同方向照百叶窗，亮缝会变。频率升高后，同一条接缝相对波长可能变得很长，辐射方向也更有选择性。',
        'Shine a flashlight on a louver from different angles. The bright gaps shift. At higher frequencies a seam can be long relative to the wavelength and radiation more directional.',
      ],
    },
    eut: {
      concept: 'wavelength',
      ask: ['为什么同一条接缝到了高频更显眼？', 'Why do seams matter at high frequency?'],
      look: [
        '转动视角观察屏幕边框和接口附近。图中没有标出真实热点。',
        'Rotate the view to inspect the bezel and ports. No actual hotspots are marked.',
      ],
      why: [
        '开孔和接缝的长度相对波长变大，若有激励电流，可能改变泄漏方向。',
        'Seams grow electrically longer and may change the direction of leakage if excited.',
      ],
      boundary: [
        '核对最大外形和线缆是否落在测量覆盖范围内。',
        'Check the maximum product extent and cable coverage.',
      ],
      story: [
        '门缝对篮球很窄，对钢珠却很宽。判断接缝的辐射也要看相对大小。波长越短，接缝占一个波长的比例越大。高速数据线靠近它时，部分高频能量可能从这里辐射出来。',
        'A gap looks small next to a ball and wide next to a bead. Waves behave differently from beads, but the relative size matters. As wavelength shrinks, a seam near a fast data line may radiate more effectively.',
      ],
    },
    mast: {
      concept: 'antenna',
      ask: ['塔不升降时还在控制什么？', 'What does a stationary mast control?'],
      look: [
        '示意中天线塔固定喇叭相对设备的位置，极化仍可切换。',
        'The mast supports a fixed horn position. Polarization remains adjustable.',
      ],
      why: [
        '位置会改变波束覆盖与有效接收分量。固定高度并不消除方向性。',
        'Position changes beam coverage and pickup. Fixed height does not remove directivity.',
      ],
      boundary: [
        '不要把项目固定高度当作所有高频试验的搜索方法。',
        'Do not assume every upper-band procedure uses a fixed height.',
      ],
      story: [
        '拍合照时相机不升降，也要保证取景范围覆盖所有人。这里的喇叭保持示例高度，仍要留意它朝向哪里、能覆盖设备的哪一部分。',
        'A fixed camera still needs to frame everyone in a group photo. The horn stays at one example height here. Its direction and the portion of the device it covers still matter.',
      ],
    },
  },
  rs: {
    antenna: {
      concept: 'am',
      ask: ['发射天线怎样让设备听见低频节奏？', 'How does the antenna carry a slower rhythm?'],
      look: [
        '看波前进入均匀域，极化按钮改变电场方向。',
        'Track the front toward the field area. Polarization changes field direction.',
      ],
      why: [
        '场强变化的包络可能在非线性输入中被检出，进入工作频带。',
        'An input nonlinearity can detect the envelope and move it into the operating band.',
      ],
      boundary: [
        '确认调制与设备功能的对应关系，并核对均匀域校准。',
        'Match modulation to device function and verify field calibration.',
      ],
      story: [
        '拉直的耳机线有时也能收音。射频场照到设备时，导线、开孔和内部走线可能拾取一小部分能量，非线性电路还会让调制节奏出现在低频端。',
        'A headphone lead can act as an antenna. Cables, apertures and internal traces can pick up RF. Nonlinear circuits may convert the modulation into a low-frequency signal.',
      ],
    },
    eut: {
      concept: 'demod',
      ask: ['没有收音机，为什么也会出现音调？', 'No radio, so where does the tone come from?'],
      look: [
        '留意接口、电缆和前端处于同一个照射环境。',
        'Notice the interface, cables and front end within the same exposure.',
      ],
      why: [
        '输入保护结构或放大器的非线性可能检出包络。先找记录链上首个异常点。',
        'Protection devices or amplifiers can detect an RF envelope. Find the earliest affected stage.',
      ],
      boundary: [
        '监测基本性能和基本安全，区分样机响应与监测装置受扰。',
        'Separate equipment behavior from interference in the monitor when assessing safety and performance.',
      ],
      story: [
        '像收音机把广播还原成声音一样，传感器入口的非线性器件也可能意外取出调制节奏。结果可能是读数起伏，或者音频通道中出现杂音。',
        'A radio recovers sound from a carrier. A nonlinear sensor input can do this unintentionally, leaving a ripple in a reading or a tone in an audio channel.',
      ],
    },
    turntable: {
      concept: 'polar',
      ask: ['哪一面迎着天线更容易受扰？', 'Which face is more susceptible?'],
      look: [
        '跟着面向角度切换，比较同一面在不同极化下的耦合条件。',
        'Watch the face change. Compare polarizations on the same side.',
      ],
      why: [
        '外壳开口、显示排线和供电口方向不同，投影变化可能使敏感面改变。',
        'Openings, flex cables and supply ports have different orientations. Changing field projection can change susceptibility.',
      ],
      boundary: [
        '动画依次转面。真实试验还要逐项核对受照区域、极化和监测工况。',
        'The animation steps through faces. Check actual illuminated regions, polarizations and operating modes.',
      ],
      story: [
        '手电从正面照不到背面的接口。换个方向，线缆和开口受到的照射就变了。比较各面时，还要记录极化方向和设备当时的功能状态。',
        'A torch aimed at the front can miss a rear connector. Changing faces exposes different cables and apertures. Record polarization and what the device was doing on each face.',
      ],
    },
    absorbers: {
      concept: 'field',
      ask: ['发射天线背后的墙也会影响设备吗？', 'Can a wall behind the transmitter matter?'],
      look: [
        '比较墙面和地面铺设的吸波体，观察发射方向。',
        'Compare wall and floor absorbers with the transmission direction.',
      ],
      why: [
        '反射会使同一区域的场强随位置改变。吸波体帮助控制额外路径。',
        'Reflections vary across the region. Absorbers limit unwanted paths.',
      ],
      boundary: [
        '检验所选方法要求的校准与验证记录，不能把两种照射法的条件互换。',
        "Check the selected method's calibration. Do not swap conditions between exposure methods.",
      ],
      story: [
        '在浴室里说话能听到回声。暗室里多次反射的波也会叠加，让同一片区域有强有弱。吸波体能削弱反射，均匀性仍需实际校准。',
        'Echoes are obvious in a tiled room. Reflections in a chamber can add or cancel, leaving stronger and weaker spots. Absorbers reduce reflections. Calibration checks the resulting field.',
      ],
    },
    table: {
      concept: 'antenna',
      ask: ['台下的线缆也会接收信号吗？', 'Can the cable below the device receive RF?'],
      look: [
        '沿主机边缘看向支撑物附近，想象电缆伸进场中的那一段。',
        'Look from the device toward the support and picture the exposed cable section.',
      ],
      why: [
        '有效长度与方向改变时，线缆的感应电压和端口电流可能一起变。',
        'Length and orientation affect induced voltage and port current.',
      ],
      boundary: [
        '保持规定线缆、附件与布置。辅助设备及其监测链也需要检查。',
        'Maintain prescribed cables and accessories. Check ancillary equipment and monitoring links.',
      ],
      story: [
        '一根导联在桌上平放或垂下，接收到的电场分量可能不同。即使主机没动，沿线进入接口的射频也可能改变。',
        'A lead laid flat can pick up a different field component from the same lead hanging down. Even with the device fixed, the RF reaching its connector can change.',
      ],
    },
    mast: {
      concept: 'field',
      ask: ['照射时为什么不用它寻找发射最大值？', 'Why not search for an emission maximum?'],
      look: ['观察天线位置和均匀域框的相对高度。', 'Compare antenna height with the outlined field area.'],
      why: [
        '这里是建立受控的入射场。覆盖不足时，设备不同位置受到的激励会不同。',
        'The aim is controlled illumination. Poor coverage means unequal stress at different locations.',
      ],
      boundary: [
        '均匀域按场地校准文件确定，几何中心不等于每一点的实测值。',
        'The calibration record defines the area. A center point cannot represent every measured location.',
      ],
      story: [
        '检查防雨外壳时，要先让水喷到规定区域。这里同样要先在设备所在区域建立规定的场，再观察设备功能。天线塔帮助保持试验所需的位置和方向。',
        'A rain test needs defined spray coverage. Here the field must cover the prescribed area before device operation can be assessed. The mast holds the antenna in the required position and orientation.',
      ],
    },
  },
  prox: {
    turntable: {
      concept: 'polar',
      ask: ['哪一面迎着天线更容易受扰？', 'Which face is more susceptible?'],
      look: [
        '跟着面向角度切换，比较同一面在不同极化下的耦合条件。',
        'Watch the face change. Compare polarizations on the same side.',
      ],
      why: [
        '外壳开口、显示排线和供电口方向不同，投影变化可能使敏感面改变。',
        'Openings, flex cables and supply ports have different orientations. Changing field projection can change susceptibility.',
      ],
      boundary: [
        '动画依次转面。真实试验还要逐项核对受照区域、极化和监测工况。',
        'The animation steps through faces. Check actual illuminated regions, polarizations and operating modes.',
      ],
      story: [
        '无线设备挨着机壳正面和靠近背部线缆，最先暴露的电路可能不同。转动样品时，留意每个方向面对天线的开口与接口。',
        'A transmitter near the display and one beside the rear cables may reach different circuits first. Watch which openings and ports face the antenna as the device turns.',
      ],
    },
    absorbers: {
      concept: 'field',
      ask: ['发射天线背后的墙也会影响设备吗？', 'Can a wall behind the transmitter matter?'],
      look: [
        '比较墙面和地面铺设的吸波体，观察发射方向。',
        'Compare wall and floor absorbers with the transmission direction.',
      ],
      why: [
        '反射会使同一区域的场强随位置改变。吸波体帮助控制额外路径。',
        'Reflections vary across the region. Absorbers limit unwanted paths.',
      ],
      boundary: [
        '检验所选方法要求的校准与验证记录，不能把两种照射法的条件互换。',
        "Check the selected method's calibration. Do not swap conditions between exposure methods.",
      ],
      story: [
        '靠近声源时仍能听到墙面反射的声音。天线靠近设备也不代表周围反射可以忽略。吸波体有助于控制周围环境，实际场还要按方法核实。',
        'You can still hear reflections near a sound source. A nearby antenna can also interact with its surroundings. Absorbers help control reflections, and the actual field needs verification.',
      ],
    },
    table: {
      concept: 'antenna',
      ask: ['台下的线缆也会接收信号吗？', 'Can the cable below the device receive RF?'],
      look: [
        '沿主机边缘看向支撑物附近，想象电缆伸进场中的那一段。',
        'Look from the device toward the support and picture the exposed cable section.',
      ],
      why: [
        '有效长度与方向改变时，线缆的感应电压和端口电流可能一起变。',
        'Length and orientation affect induced voltage and port current.',
      ],
      boundary: [
        '保持规定线缆、附件与布置。辅助设备及其监测链也需要检查。',
        'Maintain prescribed cables and accessories. Check ancillary equipment and monitoring links.',
      ],
      story: [
        '把手机放在主机旁或贴近一根外接线，受影响的功能可能不同。支撑桌有助于重复放置设备，线缆的位置也要一并记录。',
        'Placing a radio beside the enclosure or beside a lead may disturb different functions. The table helps reproduce the setup. Include cable position in the record.',
      ],
    },
    antenna: {
      concept: 'envelope',
      ask: ['换一种无线信号，骚扰会怎样变？', 'What changes with a different radio signal?'],
      look: [
        '切换模式观察频点提示和照射面（实测发射天线通常在 3 m，必要时可减至 1 m）。',
        'Read the example frequency and face (actual transmit antennas are typically at 3 m, reducible to 1 m if needed).',
      ],
      why: [
        '不同载波和调制的能量分布各异。局部输入可能只对某些组合敏感。',
        'Carrier and modulation change the energy distribution. A local input may respond only to selected combinations.',
      ],
      boundary: [
        '逐行查频点和调制。演示用通用天线外观，不指定实际型号。',
        'Check each frequency and modulation row. The generic antenna model does not prescribe hardware.',
      ],
      story: [
        '把手机放在音箱旁，偶尔能听到有节奏的杂音。机内某个输入可能把无线信号的包络转换成干扰，换一种发射方式，现象就可能变化。',
        "A phone near a speaker may produce a rhythmic buzz. A susceptible input can recover a wireless signal's envelope. Another transmission pattern may behave differently.",
      ],
    },
    eut: {
      concept: 'demod',
      ask: ['为什么手机一靠近，扬声器可能先响？', 'Why might the speaker react first?'],
      look: [
        '找显示器边框与接口。想象音频输入和控制板距外壳的距离不同。',
        'Inspect the bezel and ports. Audio inputs and control circuits sit at different depths.',
      ],
      why: [
        '前端可能将射频包络转换成可听节奏，控制板也可能经完全不同路径受扰。',
        'A front end can recover an audible envelope. The control board may couple through another route.',
      ],
      boundary: [
        '观察报警可辨识度和真实功能输出，不能以是否听见声音单独判定。',
        'Check alarm intelligibility and actual outputs. Sound alone cannot establish a verdict.',
      ],
      story: [
        '无线发射设备在扬声器附近间歇发射，输入级有时会把这种节奏变成可听声。电路也可能把它变成传感器读数的偏差，所以要同时看输出和内部记录。',
        'A nearby transmitter switching on and off can produce an audible beat in an input stage. The same effect may shift a sensor reading. Compare the output with internal logs.',
      ],
    },
    mast: {
      concept: 'wavelength',
      ask: ['若为达到高场强而缩短测距（如减至 1 m），哪些地方要重新确认？', 'What needs checking if test distance is reduced (e.g. to 1 m)?'],
      look: [
        '观察天线相对面板的位置，再比较两种安装形态。',
        'Inspect antenna position relative to the panel in each mounting example.',
      ],
      why: [
        '同一间距在不同波长下对应的电距离不同，不能简单把远场距离规律外推到近处。',
        'The same spacing represents different electrical distances. A far-field law need not hold close to a source.',
      ],
      boundary: [
        '定位要以相应要求的参考点为准。模型轮播只用于理解。',
        'Use the reference point defined by the applicable method. Cycling is illustrative.',
      ],
      story: [
        '近距离看一盏台灯，移动几厘米就会让桌角的明暗变化。若为达到场强而缩短天线测距（表 9 允许从 3 m 减至 1 m，0.3 m 则是换算假设间距），要确认受照位置、距离和方向。不同频率的波长也会改变耦合。',
        'Move a desk lamp slightly and nearby shadows shift. If antenna distance is reduced to achieve the level (Table 9 allows 3 m down to 1 m; 0.3 m is the assumed source separation), verify location, separation and orientation. Wavelength also changes with frequency.',
      ],
    },
  },
  'ce-lan': {
    'lan-aan': {
      ask: ['同一只盒子为什么接三根线？', 'Why are there three leads on one box?'],
      story: [
        '两根网线让监护仪和通信对端保持连接。第三根是同轴线，接收机通过它观察网线整体相对参考地的骚扰。AAN 还减小了对端自身噪声对结果的影响。',
        'Two Ethernet leads keep the monitor connected to its link partner. A third lead carries an RF sample to the receiver. The AAN also reduces the influence of noise from the partner.',
      ],
      look: [
        '认清 EUT、AE 和 RF 三个接口。EUT 侧接蓝线，AE 侧接橙线，RF 口接绿线。再看底部与参考平面搭接的铜板。',
        'Identify the blue EUT cable, orange AE cable and green RF lead. Notice the copper bonding plate beneath the AAN.',
      ],
      why: [
        'AAN 稳定网口看到的共模阻抗，表 7 的基准是 150 Ω。双绞线的差模阻抗、接收机输入阻抗和这个共模阻抗各有用途，不能混用。',
        'The AAN stabilizes the common-mode impedance at the port. Table 7 uses a 150 Ω reference. Distinguish this from differential pair impedance and the receiver input impedance.',
      ],
      concept: 'emission',
      boundary: [
        '按 CISPR 32 表 C.1 和 C.4.1.6.2 选择测量程序。线缆类别、线对数、LCL 和适配器都要匹配。PoE 还要核对供电兼容性。',
        'Select the procedure using CISPR 32 Table C.1 and C.4.1.6.2. Match category, pair count, LCL and adapters. Verify power compatibility for PoE.',
      ],
    },
    'lan-eut': {
      ask: ['数据没丢，为什么还能测到骚扰？', 'Why can there be noise with no packet loss?'],
      story: [
        '接收数据时，芯片看一对线两端电压的差。两根线相对地一起上下变化，这个差可能几乎不动，整条线却在向外传递共模噪声。',
        'Data recovery depends on the difference between two wires. If both voltages move together relative to ground, their difference may hardly change while common-mode noise travels along the cable.',
      ],
      look: [
        '沿主机网口找蓝色双绞线。这里是设备把骚扰送出，CS 传导抗扰度则由外部施加射频干扰。',
        'Trace the blue cable from the port. Emissions travel out of the device. In conducted RF immunity testing, an external source applies RF.',
      ],
      why: [
        '两条路径的阻抗或寄生电容不相等时，原本等幅反向的信号可能出现同向分量。下图只抽出一对线，切换平衡程度，观察两根线的平均电位。',
        'Unequal impedances or stray capacitances can convert an opposite-polarity pair into a common-mode component. Change the balance of this one-pair example and watch the mean potential.',
      ],
      concept: 'balance',
      boundary: [
        '按 CISPR 11:2024 的 3.1.34 看预期连接对象。接局域网的铜缆以太网口是典型例子。仅凭 RJ45 外形无法判定专用互连是否适用。',
        'Use intended connections under 3.1.34 of CISPR 11:2024. Copper Ethernet into a LAN is a typical case. An RJ45 shell alone cannot classify a proprietary interconnect.',
      ],
    },
    'lan-ae': {
      ask: ['为什么网线另一头还要接设备？', 'Why connect a device at the far end?'],
      story: [
        '只插一根悬空网线，主机可能一直在寻找对端。接上 AE 后，双方协商速率并交换业务数据，主机内的活动才有代表性。',
        'An open cable may leave the monitor searching for a link. With an AE present the endpoints negotiate speed and exchange data, allowing representative operation.',
      ],
      look: [
        '从右侧对端沿橙线找到 AAN。橙色箭头只标出通信的一段，实际链路可双向收发。',
        'Trace the orange cable from the partner on the right to the AAN. The arrow shows one segment of traffic. The actual link can carry data both ways.',
      ],
      why: [
        '链路速率和业务负载能改变重复活动的节奏。下面只比较两种重复频率对谱线间距的影响。实际以太网的编码、扰码和时钟都可能改变频谱。',
        'Link speed and traffic can change repeated activity. Compare two repetition rates and their spectral spacing. Ethernet coding, scrambling and clocks also shape the real spectrum.',
      ],
      concept: 'spectrum',
      boundary: [
        '按 CISPR 32 附录 B 核对端口激励，记录对端、协商速率和实际数据活动。仅靠亮灯或偶发的 ping 不足以说明代表性。',
        'Check port exercise under Annex B of CISPR 32. Record the partner, negotiated rate and actual data activity. A link light or occasional ping alone cannot establish representativeness.',
      ],
    },
    'lan-rx': {
      ask: ['接收机屏幕上的电平能直接查表吗？', 'Can I compare the screen reading directly?'],
      story: [
        'AAN 和同轴线会改变送到接收机的电平。先查接收机是否已经加载修正曲线，再把结果还原到网口，避免漏加或重复加。',
        'The AAN and coaxial path change the level reaching the receiver. Check any correction curves already loaded before referring the result back to the port.',
      ],
      look: [
        '沿绿线从 RF 口找到接收机。点播放栏中的表 7，按频率查看 A 类或 B 类的 QP 与 AV 限值。',
        'Follow green from the RF port to the receiver. Open Table 7 in the playback bar to read Class A or B limits for each detector at your frequency.',
      ],
      why: [
        '用对数单位表示时，端口电平等于原始电平加该频点的分压系数和通路损耗。下图用假设读数演示同一修正量加一次和加两次的差别。',
        'In logarithmic units add the voltage division factor and path losses at the frequency of interest. This example applies one hypothetical correction once or twice.',
      ],
      concept: 'correction',
      boundary: [
        'AAN 电压法依 C.4.1.6.2 修正后比对电压限值。非侵入法另按 C.4.1.6.4 评估电流和修正后电压，不能换算一列代替两项测量。',
        'For the AAN method compare corrected voltage under C.4.1.6.2. The non-invasive method in C.4.1.6.4 evaluates current and corrected voltage. Converting one column cannot replace both measurements.',
      ],
    },
  },
  ce: {
    'ce-lisn': {
      concept: 'emission',
      ask: ['为什么要在电源线上放一个测量网络？', 'Why insert a network into the mains lead?'],
      look: [
        '看设备侧、供电侧和通向接收机的取样路径。',
        'Identify the device side, supply side and sampling branch to the receiver.',
      ],
      why: [
        'LISN 让测量端看到较可重复的射频阻抗，并把骚扰送到测量口。',
        'The LISN provides a reproducible RF impedance and routes noise to a measurement port.',
      ],
      boundary: [
        '核对网络类型、端接、供电制式和受测线别。',
        'Verify network type, termination, supply arrangement and conductor under test.',
      ],
      story: [
        '水泵从水管取水，阀门开合也会让水管振动。电源线同样会把设备的高频骚扰带出来。人工电源网络为它提供可重复的阻抗条件，还留出一个取样口给接收机。',
        'A pump draws water through a pipe, yet a switching valve can shake the pipe. Equipment also sends high-frequency noise back along its mains lead. The LISN provides controlled impedance and a sampling port for the receiver.',
      ],
    },
    'ce-eut': {
      concept: 'paths',
      ask: ['两根线上的骚扰方向一样吗？', 'Does noise on both wires flow the same way?'],
      look: [
        '看主机出口和橙色回流。画面把电缆简化成一条路径。',
        'Watch the cable exit and orange return. The illustration condenses the cable into one path.',
      ],
      why: [
        '差模电流在线对间往返，共模电流可能同向流出并经别处返回。比较两路时还要考虑相位。',
        'Differential current returns on the pair. Common current may return elsewhere. Phase matters when comparing conductors.',
      ],
      boundary: [
        '诊断性分离与标准端子测量要分别记录。',
        'Keep diagnostic separation distinct from standard terminal readings.',
      ],
      story: [
        '想象两辆并排的小车，可以一起向前，也可以相向而行。两根电源线上的高频电流同样既可能同向，也可能反向。两种成分常会同时出现。',
        'Two carts can roll side by side or in opposite directions. High-frequency currents on two mains conductors can do either. A real cable often carries a mixture of both patterns.',
      ],
    },
    'ce-receiver': {
      concept: 'spectrum',
      ask: ['接收机上的等间距尖峰在说什么？', 'What can regularly spaced peaks tell us?'],
      look: [
        '看取样支路从网络接入接收机。屏幕图案不代表实时频谱。',
        'Follow the sampled signal to the receiver. Its screen is illustrative.',
      ],
      why: [
        '重复的开关电流可能留下梳状频谱。检波器的时间响应也会改变读数。',
        'Repetitive switching may create a comb spectrum. Detector timing also changes readings.',
      ],
      boundary: [
        '记录带宽、检波器与频率。不同检波结果分别对照限值。',
        "Log bandwidth, detector and frequency. Use each detector's own limit.",
      ],
      story: [
        '一串规律的鼓点既有基本节奏，也含有更高的音调。接收机把不同频率分开来看。如果几根峰的间距相同，可以先把这个间距和设备的开关频率作比较。',
        "A regular drumbeat has a basic rhythm and higher tones. A receiver separates frequencies. If a series of peaks is equally spaced, compare the spacing with the converter's switching frequency.",
      ],
    },
    'ce-wall': {
      concept: 'coupling',
      ask: ['设备没有碰墙，电流怎么能回来？', 'How can current return without touching the wall?'],
      look: ['看主机周围的金属参考面和回流示意。', 'Look at the metal reference planes and depicted return.'],
      why: [
        '机壳与参考面之间的分布电容可承载高频位移电流。距离改变会影响它。',
        'Stray capacitance to the reference plane supports displacement current. Separation affects it.',
      ],
      boundary: [
        '保持规定间距和电缆形态。橙线不代表额外的接地跳线。',
        'Keep the required spacing and cable arrangement. Orange is not a bonding jumper.',
      ],
      story: [
        '电容的两片金属中间本来就隔着绝缘层。机壳与附近金属面也有类似作用。电压快速变化时，电场随之改变，回路中便可能出现高频电流。',
        'A capacitor has two conductors separated by insulation. The enclosure and a nearby metal surface can behave in the same way. A rapidly changing voltage can drive current in this loop.',
      ],
    },
  },
  harmonics: {
    'ce-eut': {
      concept: 'current',
      ask: ['为什么电源只在波峰附近忙？', 'Why can a supply draw current mainly near the peak?'],
      look: [
        '从设备入口想象整流桥后接一只储能电容。',
        'Picture a reservoir capacitor after the input rectifier.',
      ],
      why: [
        '整流电压足够高时才有显著充电电流。充电窗口变窄时，电流更集中。',
        'Significant recharge current flows only when rectified voltage is high enough. A narrow window concentrates current.',
      ],
      boundary: [
        '核对正常工作周期与输入功率，不能只取负载最低的一段。',
        'Check normal cycles and input power. Do not sample only the lightest load.',
      ],
      story: [
        '匀速喝水和只在水杯送到面前时猛喝几口，喝到的总量可以相同。整流后接储能电容的电源，可能只在交流电压接近峰值时集中取电。',
        'Sipping steadily and gulping intermittently can deliver the same amount. A rectifier with a reservoir capacitor may draw most of its current near the voltage peaks.',
      ],
    },
    'ce-receiver': {
      concept: 'harmonic',
      ask: ['为什么仪器要分出每一次谐波？', 'Why does the analyzer separate individual orders?'],
      look: [
        '这台仪器在当前模式代表电流分析仪。看小图的基波与三次柱。',
        'Here the instrument represents a current analyzer. Compare the first and third bars.',
      ],
      why: [
        '总畸变反映一组分量的整体大小，单次谐波则可能分别受到限制。',
        'Total distortion summarizes several components. Individual orders can have separate limits.',
      ],
      boundary: [
        '按适用类别核对每次限值、观察时段和所用单位。',
        'Check limits, observation windows and units for each order in the applicable class.',
      ],
      story: [
        '听一个和弦时，知道总音量还不够。要判断哪一个音太响，就要把各个音分开。分析仪把电流拆成基波和各次谐波，方便逐项对照适用限值。',
        "A chord's overall volume cannot tell you which note is too loud. The analyzer separates the fundamental and harmonics so that each current can be checked against the applicable limit.",
      ],
    },
    'ce-source': {
      concept: 'harmonic',
      ask: ['供电电压本来就不够圆滑，会怎样？', 'What if the source is already distorted?'],
      look: [
        '找纯净交流源。它与 CE 中的人工电源网络用途不同。',
        'Find the AC source. It has a different role from a CE LISN.',
      ],
      why: [
        '背景电压的谐波会改变整流导通时刻，进而改变输入电流的形状。',
        'Supply harmonics can shift rectifier conduction timing and reshape input current.',
      ],
      boundary: [
        '核对源质量、负载点和仪器设置。先排除源失真引入的偏差。',
        'Verify source quality, loading and analyzer settings before attributing distortion.',
      ],
      story: [
        '要判断一只音箱有没有失真，先要知道播放的录音是否干净。供电电压本身若已变形，也会改变整流器每次开始和停止取电的时刻。',
        "To judge a speaker's distortion, start with a clean recording. A distorted supply voltage can change when the rectifier begins and ends each pulse of current.",
      ],
    },
    'ce-wall': {
      concept: 'current',
      ask: ['墙面反射会决定谐波次数吗？', 'Does a wall set harmonic order?'],
      look: [
        '忽略共用台架上的金属墙，转向交流输入端和电流分析仪。',
        'Look past the shared metal wall toward the input and current analyzer.',
      ],
      why: [
        '分析的是电源周期内电流怎样分布。墙面的射频回流不决定谐波序号。',
        'Order depends on current distribution within a mains cycle. RF wall returns do not set it.',
      ],
      boundary: [
        '共用背景不能作为谐波测试的附加布置要求。',
        'Shared scenery adds no harmonic test requirement.',
      ],
      story: [
        '给节拍器换一面背景墙，不会把每秒三拍变成五拍。两项共用这座试验台，谐波次数取决于该分量的频率与基波频率之比。',
        "Changing the wall behind a metronome does not change its beat. This bench is shared. Harmonic order comes from the ratio of a component's frequency to the fundamental.",
      ],
    },
  },
  flicker: {
    'ce-source': {
      concept: 'variation',
      ask: ['为什么要定义供电阻抗？', 'Why define the supply impedance?'],
      look: [
        '找到交流源，设想源与设备之间还有一个参考阻抗。',
        'Locate the AC source. Imagine the reference impedance between it and the load.',
      ],
      why: [
        '负载电流突变会在源阻抗上产生电压变化。只看电流无法直接评定闪烁。',
        'A load step changes the drop across the source impedance. Current alone cannot establish flicker.',
      ],
      boundary: [
        '画面未单独建模参考阻抗，实际应按适用方法核对。',
        'The reference impedance is not drawn separately. Check it against the method.',
      ],
      story: [
        '几个人共用一段水管，有人突然开大水龙头，其他支路水压也会变。设备电流突变时，供电阻抗上的压降变化会影响同一供电点的电压。',
        'A tap opened suddenly can lower pressure in a shared pipe. A load step changes the voltage drop across the supply impedance and can affect other loads on the same node.',
      ],
    },
    'ce-eut': {
      concept: 'duration',
      ask: ['一次加热和反复调温有何不同？', 'How do start-up and cycling differ?'],
      look: [
        '想象设备内加热器或压缩机周期启停，观察电源线的连接位置。',
        'Imagine a heater or compressor cycling. Locate the input lead.',
      ],
      why: [
        '变化幅度相同，出现频率和持续时间也会影响闪烁评价。',
        'Even at equal depth, repetition and duration affect flicker assessment.',
      ],
      boundary: [
        '选取能代表负载控制周期的运行条件，并记录启停。',
        'Use representative control cycles and log switching events.',
      ],
      story: [
        '灯偶尔暗一下和每隔几秒就暗一下，人的感受很不一样。加热器的控制节奏会影响供电点电压变化出现的频度，所以要观察完整的工作周期。',
        'A lamp dimming once feels different from one dimming every few seconds. Heater control determines how often the voltage changes. Observe a full operating cycle.',
      ],
    },
    'ce-receiver': {
      concept: 'duration',
      ask: ['为何不只记录一次最低电压？', 'Why is the lowest voltage insufficient?'],
      look: [
        '把共用仪表当成观察点。真正参与运算的是该点电压随时间的记录。',
        'Use the shared instrument as a marker. Analysis requires voltage over time at the test point.',
      ],
      why: [
        '最大变化、稳态变化和闪烁严重度衡量不同特征，单个谷值无法替代。',
        'Maximum change, steady change and flicker severity describe different features.',
      ],
      boundary: [
        '分别查看短期和长期结果的取得方式及观察时间。',
        'Check the method and duration behind short- and long-term values.',
      ],
      story: [
        '拍一张最暗时的照片，看不出灯是偶尔暗一次还是一直在闪。要看整段电压记录，才能把一次变化的幅度与一段时间内的闪烁影响分开。',
        'A single photo of a dim lamp cannot tell you how often it flickered. A voltage record over time separates the size of one change from the cumulative flicker effect.',
      ],
    },
    'ce-wall': {
      concept: 'variation',
      ask: ['这面金属墙和灯的明暗有什么关系？', 'Does the metal wall determine lamp flicker?'],
      look: [
        '墙是共用背景。找出交流电源和负责变化检测的仪表。',
        'The wall is shared scenery. Find the supply and voltage analyzer.',
      ],
      why: [
        '电压波动来自共用阻抗上的压降变化，金属墙的距离不代表这个阻抗。',
        'Voltage fluctuates as the drop across shared impedance changes. Wall distance is no proxy for it.',
      ],
      boundary: [
        '不要沿用 CE 墙距来解释电压变化限值。',
        'CE wall spacing does not define voltage-change limits.',
      ],
      story: [
        '邻居打开大功率电器，你家灯暗了一下。要找的是共用供电线路上的压降。金属墙沿用传导发射场景，闪烁测量另看规定的电源和参考阻抗。',
        'A neighbor starts a large appliance and the lights briefly dim. Look for a voltage drop in the shared supply. The wall belongs to the shared emissions bench. Flicker depends on the specified source and reference impedance.',
      ],
    },
  },
  contact: {
    'esd-gun': {
      concept: 'impulse',
      ask: ['静电枪碰到金属后，电流往哪里走？', 'Where does the current go after contact?'],
      look: [
        '看枪头移向设备金属边框，再看它移向耦合板。',
        'Follow the tip to a conductive device surface and then to a coupling plate.',
      ],
      why: [
        '放电电流在导体表面和分布路径中分流，快速前沿可在附近回路感应电压。',
        'Current divides among surface and distributed paths. A fast edge can induce voltage in nearby loops.',
      ],
      boundary: ['核对接触表面、点位、放电方法与试验计划。', 'Check the surface, target, method and plan.'],
      story: [
        '鞋底在地毯上摩擦后，你碰一下金属门把就可能放电。电荷沿可用的导电和耦合路径迅速重新分布。静电枪把这一次突然的电流变化做成可重复的试验。',
        'After walking on carpet, touching a metal handle may cause a discharge. Charge redistributes quickly through available conductive and coupling paths. The gun reproduces this abrupt current event.',
      ],
    },
    'esd-eut': {
      concept: 'return',
      ask: ['为什么打外壳，里面的主控却会复位？', 'Why can a chassis strike reset a controller?'],
      look: [
        '观察目标是否落在设备本体，对照接缝和接口位置。',
        'Check whether the target is on the device. Locate seams and connectors.',
      ],
      why: [
        '高速电流若与复位或供电共用回流阻抗，局部参考电位会短暂移动。',
        'Fast current through shared impedance can shift the local reference of supply or reset circuits.',
      ],
      boundary: [
        '受试点按正常使用可触性评估，记录功能影响和恢复方式。',
        'Assess normal accessibility. Record functional effect and recovery.',
      ],
      story: [
        '两个人共用一段窄走道，一人突然跑过，另一人就得让路。放电和控制电路若共用一段回流路径，突变电流也可能让控制器看到的参考电位跳动，触发复位。',
        'Two people share a narrow path. One dashes past and the other must move. If a discharge shares a return path with control circuitry, a sudden shift in the reference potential can trigger a reset.',
      ],
    },
    'esd-hcp': {
      concept: 'coupling',
      ask: ['水平板在桌上做什么？', 'What is the horizontal plate for?'],
      look: [
        '台式设备下方是水平板。切到接触模式看枪头移到板边。',
        'The plate sits below the tabletop unit. Contact mode shows a strike near its edge.',
      ],
      why: [
        '板电位快速变化时，邻近机壳和线束可经电场耦合拾取扰动。',
        'Fast changes in plate potential couple into a nearby enclosure and harness.',
      ],
      boundary: [
        '间接放电按接触法另看。落地模式没有这块水平板。',
        'See contact mode for indirect discharge. Floor mode omits the horizontal plate.',
      ],
      story: [
        '敲一下桌面，旁边的杯子也会震。打在水平板上的快速电流会在附近产生瞬变场。即使枪尖没有碰主机，主机下方的线路也可能受到影响。',
        'Tap the desk and a nearby cup shakes. A discharge to the horizontal plate produces a transient field nearby. Wiring beneath the device may be disturbed even when the gun does not touch the device.',
      ],
    },
    'esd-vcp': {
      concept: 'coupling',
      ask: ['旁边竖起一块板，模拟什么？', 'What does the upright plate simulate?'],
      look: [
        '找到设备旁的竖板。在接触模式留意目标名称中的 VCP。',
        'Find the upright plate. Look for VCP in contact-mode targets.',
      ],
      why: [
        '邻近导体遭到放电时，板和邻近线路间的电位差可能迅速变化。小图用一种电容耦合路径解释感应电流，实际还可能存在磁场耦合。',
        'A discharge to a nearby conductor can rapidly change the voltage between the plate and nearby wiring. This model shows capacitive pickup. Magnetic coupling is also possible.',
      ],
      boundary: [
        '板的位置和受照面按规定确认。小图不能还原瞬态场强。',
        'Confirm plate location and faces. The inset cannot reconstruct transient field strength.',
      ],
      story: [
        '想象有人在设备旁边触碰金属柜门。竖板用来模拟邻近物体遭到放电的情形。设备靠近板的一侧，尤其是接缝和接口，可能先受到影响。',
        'Imagine someone touching a metal cabinet beside the device. The vertical plate represents a discharge to a nearby object. Seams and ports on the facing side may be particularly exposed.',
      ],
    },
    'esd-bleeder': {
      concept: 'decay',
      ask: ['板上的电荷怎样慢慢退去？', 'How does a plate lose its charge?'],
      look: [
        '沿耦合板看向带电阻的泄放路径，再对照枪柄垂下的回流电缆。',
        "Compare the resistive plate lead with the gun's return cable.",
      ],
      why: [
        '泄放电阻限制电荷消散速度。它的作用与枪的脉冲回流不同。',
        "Resistance controls charge decay. The gun's pulse return is separate.",
      ],
      boundary: [
        '检查泄放路径两端和连接完整性，不能用普通短线替代。',
        'Check both ends and continuity. A simple jumper is not a substitute.',
      ],
      story: [
        '水箱底部开一个小孔，水会慢慢流走。板上的电荷也能沿带电阻的电缆逐渐释放。另看枪柄引出的线，它承担放电回路的另一项任务。',
        'Water drains slowly through a small opening. Charge on a plate can similarly dissipate through a resistive lead. Notice the separate cable from the gun handle, which serves the discharge return path.',
      ],
    },
    'esd-grp': {
      concept: 'return',
      ask: ['参考面能否让所有位置一直等电位？', 'Is every point always at the same potential?'],
      look: [
        '从枪柄沿回流电缆找到参考地板，观察橙线分步示意。',
        'Trace the return cable from the grip to the ground plane. Watch the orange guide.',
      ],
      why: [
        '即使导体直流电阻很小，快速电流仍会在路径电感上产生电压。',
        'Even a low-resistance conductor develops inductive voltage under a fast current transient.',
      ],
      boundary: [
        '核对回流电缆走向和参考面，勿按动画增设连接。',
        'Check the return cable and plane. Do not add wiring based on the animation.',
      ],
      story: [
        '同一条水管两端，在水流突然变化时也可能有压力差。即使是整块金属，放电前沿很快时，路径上不同位置也可能短暂出现电位差。',
        'A rapid change in flow can cause a pressure difference along a single pipe. Different points on one metal plane can briefly differ in potential during a fast discharge.',
      ],
    },
  },
  air: {
    'esd-gun': {
      concept: 'discharge',
      ask: ['为什么要换成圆头？', 'Why change the tip?'],
      look: [
        '比较空气放电与接触模式的电极外观。看电极靠近绝缘边框。',
        'Compare the electrode profiles and watch the approach to an insulating edge.',
      ],
      why: [
        '电极几何影响局部场分布。空气放电由间隙击穿形成，重复性还受环境影响。',
        'Electrode shape affects local fields. An air discharge involves gap breakdown and depends on the environment.',
      ],
      boundary: [
        '确认电极和实际发生的放电。动画循环次数不能当成试验记录。',
        'Verify the electrode and actual events. Do not count animation cycles as trials.',
      ],
      story: [
        '干燥时手刚靠近门把，火花就可能跳过最后一点间隙。圆头电极让空气放电的接近过程有规定的端部形状。放电时刻还跟间距、表面和环境有关。',
        'On a dry day a spark may jump the last gap before you touch a handle. A rounded tip gives air discharge a defined electrode shape. The gap, surface and environment still influence when a spark occurs.',
      ],
    },
    'esd-eut': {
      concept: 'coupling',
      ask: ['塑料面板能完全挡住静电吗？', 'Does plastic block all ESD effects?'],
      look: [
        '看枪尖指向按键缝和显示边框，内部电路只作想象。',
        'Watch the button gap and bezel. Internal circuitry is not modeled.',
      ],
      why: [
        '即便没有直接导电接触，电位快速变化仍可经分布电容影响附近排线。',
        'Even without conductive contact, a voltage edge may couple into a nearby flex cable.',
      ],
      boundary: [
        '对绝缘面和缝隙分别记录实际放电情况，不能只按外观推断。',
        'Record actual events on surfaces and seams instead of relying on appearance.',
      ],
      story: [
        '隔着玻璃能让触摸屏感知手指，说明绝缘层并不隔绝所有电场。放电时，面板附近突变的电位也可能经分布电容影响内部排线。',
        'A touch screen can sense a finger through glass. Insulation does not block every electric field. A sudden voltage change near the panel may couple into an internal ribbon cable.',
      ],
    },
    'esd-hcp': {
      concept: 'coupling',
      ask: ['水平板在桌上做什么？', 'What is the horizontal plate for?'],
      look: [
        '台式设备下方是水平板。切到接触模式看枪头移到板边。',
        'The plate sits below the tabletop unit. Contact mode shows a strike near its edge.',
      ],
      why: [
        '板电位快速变化时，邻近机壳和线束可经电场耦合拾取扰动。',
        'Fast changes in plate potential couple into a nearby enclosure and harness.',
      ],
      boundary: [
        '间接放电按接触法另看。落地模式没有这块水平板。',
        'See contact mode for indirect discharge. Floor mode omits the horizontal plate.',
      ],
      story: [
        '这块板随台式布置一起出现。它是间接接触放电的目标之一。此刻圆头枪正在接近设备表面，切到接触模式才能看见枪移向水平板。',
        'This plate remains in the tabletop setup. It is a target for indirect contact discharge. Here the round tip approaches the device. Switch to Contact to see the gun move to the plate.',
      ],
    },
    'esd-vcp': {
      concept: 'coupling',
      ask: ['旁边竖起一块板，模拟什么？', 'What does the upright plate simulate?'],
      look: [
        '找到设备旁的竖板。在接触模式留意目标名称中的 VCP。',
        'Find the upright plate. Look for VCP in contact-mode targets.',
      ],
      why: [
        '邻近导体遭到放电时，板和邻近线路间的电位差可能迅速变化。小图用一种电容耦合路径解释感应电流，实际还可能存在磁场耦合。',
        'A discharge to a nearby conductor can rapidly change the voltage between the plate and nearby wiring. This model shows capacitive pickup. Magnetic coupling is also possible.',
      ],
      boundary: [
        '板的位置和受照面按规定确认。小图不能还原瞬态场强。',
        'Confirm plate location and faces. The inset cannot reconstruct transient field strength.',
      ],
      story: [
        '竖板仍在设备旁边，但当前的目标是设备表面或缝隙。想比较旁边金属物体被放电的影响，可以切到接触模式，观察枪头移向 VCP。',
        'The plate is beside the device, but this demonstration targets a surface or seam. Switch to Contact to see the gun approach the VCP and explore a nearby discharge.',
      ],
    },
    'esd-bleeder': {
      concept: 'decay',
      ask: ['板上的电荷怎样慢慢退去？', 'How does a plate lose its charge?'],
      look: [
        '沿耦合板看向带电阻的泄放路径，再对照枪柄垂下的回流电缆。',
        "Compare the resistive plate lead with the gun's return cable.",
      ],
      why: [
        '泄放电阻限制电荷消散速度。它的作用与枪的脉冲回流不同。',
        "Resistance controls charge decay. The gun's pulse return is separate.",
      ],
      boundary: [
        '检查泄放路径两端和连接完整性，不能用普通短线替代。',
        'Check both ends and continuity. A simple jumper is not a substitute.',
      ],
      story: [
        '空气放电要看枪尖与目标之间的间隙。板上的电阻线另有作用，它像缓慢放水的小孔，让耦合板上的电荷逐渐消散。',
        'Watch the gap between the tip and the target in air discharge. The resistive lead on the plate works like a slow drain, allowing charge on the plate to dissipate.',
      ],
    },
    'esd-grp': {
      concept: 'return',
      ask: ['参考面能否让所有位置一直等电位？', 'Is every point always at the same potential?'],
      look: [
        '从枪柄沿回流电缆找到参考地板，观察橙线分步示意。',
        'Trace the return cable from the grip to the ground plane. Watch the orange guide.',
      ],
      why: [
        '即使导体直流电阻很小，快速电流仍会在路径电感上产生电压。',
        'Even a low-resistance conductor develops inductive voltage under a fast current transient.',
      ],
      boundary: [
        '核对回流电缆走向和参考面，勿按动画增设连接。',
        'Check the return cable and plane. Do not add wiring based on the animation.',
      ],
      story: [
        '火花只是一瞬间能看见的那一段。沿枪柄下方的回流线找到参考平面，再想想电流在整个回路中经过的路径。',
        'The spark shows only one short section of the event. Follow the return cable from the handle to the reference plane and consider the rest of the current path.',
      ],
    },
  },
  surge: {
    'ci-generator': {
      concept: 'energy',
      ask: ['浪涌发生器的两个峰值能相乘吗？', "Can the generator's two peaks be multiplied?"],
      look: [
        '箭头从发生器出发。开路电压和短路电流描述两种不同的负载条件。',
        'The arrow starts at the generator. Open voltage and short current describe different loads.',
      ],
      why: [
        '实际器件吸收的能量要由同一时刻的端电压和电流得到。',
        'Absorbed energy depends on simultaneous voltage and current at the component.',
      ],
      boundary: [
        '核查组合波校准和源阻抗条件，不把两个标称峰值当成同一次器件受力。',
        'Check calibration and source impedance. Two rated peaks do not describe a single device stress.',
      ],
      story: [
        '水泵关阀时的最高压力和开阀时的最大流量，出现在不同条件下。浪涌发生器的开路电压和短路电流也分别测得。要看某个器件吸收的能量，需要它实际承受的电压与电流随时间的记录。',
        "A pump's shutoff pressure and maximum flow occur under different conditions. A surge generator's open-circuit voltage and short-circuit current are measured separately too. To find absorbed energy, use the actual voltage and current at the part over time.",
      ],
    },
    'ci-cdn': {
      concept: 'terminal',
      ask: ['冲击到底加在哪两点之间？', 'Which two terminals receive the impulse?'],
      look: [
        '看发生器与电源入口之间的盒体。线对线和线对地在模型中共用这条示意线。',
        'The box sits between source and inlet. Line-to-line and line-to-earth share a single illustration.',
      ],
      why: [
        '先分清每根线相对于参考点的电位，再看两线之间的电压。施加点和回流路径决定哪些器件承受冲击。',
        'Separate potentials relative to a reference from the voltage across the pair. The point of application and return path determine which parts are stressed.',
      ],
      boundary: [
        '按适用的网络和接线矩阵记录每种组合，不能只写最大电压。',
        'Record each applicable coupling network and pair, not just the maximum voltage.',
      ],
      story: [
        '同样一次压力冲击，施加在哪两个接口之间，会改变水流走哪条支路。浪涌在线与线之间或线与地之间施加时，也可能经过不同的保护器件。先分清受试端点，再看动画中的入口。',
        'The two connections chosen for a pressure pulse determine which branch sees the flow. A surge between lines can stress different protection components from a surge to earth. Identify the test terminals before following the inlet.',
      ],
    },
    'ci-eut': {
      concept: 'clamp',
      ask: ['有保护器件为什么还会出问题？', 'Why can a protected input still fail?'],
      look: [
        '从设备入口往机内想，分开看保护器件、后级电源和控制部分。',
        'Distinguish the inlet protection, downstream supply and controller.',
      ],
      why: [
        '钳位有动态残压。保护支路与后级共用的路径还可能把脉冲带进内部。',
        'A dynamic clamp leaves voltage. A shared return may carry part of the pulse into the product.',
      ],
      boundary: [
        '记录瞬时表现和试后状态，损伤、温升和安全风险需单独评估。',
        'Record transient and post-test behavior. Assess damage, heating and safety separately.',
      ],
      story: [
        '泄压阀打开以后，管道里仍然有压力。保护器件导通时也会保留一定电压，再加上连接路径上的瞬态压降，后级可能仍承受较高应力。',
        'A relief valve opens, yet pressure remains in the pipe. A conducting protector still has voltage across it. A transient drop along its connections can add to what the downstream circuit sees.',
      ],
    },
    'ci-grp': {
      concept: 'return',
      ask: ['电流一定沿着保护地返回吗？', 'Must the impulse return through protective earth?'],
      look: [
        '区分参考面、产品保护地和试验网络。画面只给出施加方向。',
        'Distinguish reference plane, protective earth and coupling network. Only the outward path is shown.',
      ],
      why: [
        '线间和对地应力的闭合路径不同，共用阻抗会带来额外压降。',
        'Line-to-line and line-to-earth loops differ. Shared impedance can add stress.',
      ],
      boundary: [
        '按产品防护类别和实际结构核对，不能临时增加或断开保护地。',
        'Review construction and protection class. Never improvise or disconnect protective earth.',
      ],
      story: [
        '想象水从两根管道之间流过，有时又会分流到其他支路。线间和对地浪涌的回路不同。即使没有保护地线，也要核对实际施加方式和可能的回流路径。',
        'Flow between two pipes can split into other branches. Line-to-line and line-to-earth surges follow different paths. Even without a protective earth conductor, check the specified coupling and possible returns.',
      ],
    },
  },
  cs: {
    'ci-cdn': {
      concept: 'cm',
      ask: ['为什么要把干扰送到一整束线上？', 'Why couple RF to a cable bundle?'],
      look: [
        '两只 CDN 都落在金属参考面上，主机放在 0.10 m 绝缘垫上。从机壳投影到每只 CDN 的水平净距均为 0.20 m。',
        'Both CDNs sit on the metal plane. A 0.10 m insulating support holds the EUT. Each CDN is 0.20 m horizontally from the projected case edge.',
      ],
      why: [
        '网络建立受控的共模激励。设备输入的不对称可能把它转换成差模误差。',
        'The network establishes common-mode excitation. Input imbalance can convert it to differential error.',
      ],
      boundary: [
        '按 GB/T 17626.6—2017 第 7.1、7.2 条和图 10 注 b 核对。水平距离 L 为 0.1–0.3 m。本例只在一只非注入 CDN 的射频口接 50 Ω 负载。端口和端接选择另见 7.4.3、7.5。',
        'See GB/T 17626.6—2017, 7.1, 7.2 and Fig. 10 note b. Horizontal distance L is 0.1–0.3 m. In this example one non-injecting CDN has a 50 Ω load at its RF port. See 7.4.3 and 7.5 for port and termination selection.',
      ],
      story: [
        '长线会像天线一样接收外界广播。试验用受控的射频信号模拟电缆拾取的干扰。前端两路稍有差异，就可能把一起移动的电位变成测量误差。',
        'A cable can act as a receiving antenna. The test simulates picked-up RF under controlled conditions. A small imbalance can turn a shared disturbance into a measurement error.',
      ],
    },
    'ci-generator': {
      concept: 'am',
      ask: ['射频信号怎样带上调制？', 'How is the RF signal modulated?'],
      look: [
        '选射频源，沿连接到网络的方向看信号从哪里进入。',
        'Select the RF source and trace its connection to the network.',
      ],
      why: [
        '载波频率决定耦合与谐振条件，包络可能在受扰电路中被检出。',
        'Carrier frequency influences coupling and resonance. An affected circuit may detect the envelope.',
      ],
      boundary: [
        '把未调制校准条件、实际施加的调制和功能监测分别核对。',
        'Distinguish unmodulated calibration, applied modulation and functional monitoring.',
      ],
      story: [
        '把一声持续的高音按慢节奏调大、调小，音高没变，响度却有了起伏。射频源也可以让高频载波的幅度按较慢的节奏变化。',
        'Turn a sustained high note up and down slowly. Its pitch stays fixed while its loudness changes. An RF source can similarly vary the amplitude of a carrier at a lower rate.',
      ],
    },
    'ci-eut': {
      concept: 'demod',
      ask: ['主机为什么只在某些频点出现误差？', 'Why do errors appear only at some frequencies?'],
      look: [
        '观察主机的电缆入口。对比频点、采样和屏幕日志。',
        'Find the cable entry. Compare frequency, acquisition and display logs.',
      ],
      why: [
        '前端、线缆和滤波器会选择性地传递射频。非线性器件可能检出低频包络。',
        'The front end, cable and filters select frequencies. Nonlinear components can recover the envelope.',
      ],
      boundary: [
        '区分工作信号、监测附件和注入链本身的影响。',
        'Check functional signals, monitoring accessories and the injection chain separately.',
      ],
      story: [
        '收音机调到合适频率时声音最清楚。外接线和输入电路也对某些频率更敏感。信号进入后，还可能被器件转换成低频误差。',
        'A radio responds most strongly near a tuned frequency. Cables and input circuits can favor certain frequencies too. Once inside, the signal may be converted into a low-frequency error.',
      ],
    },
    'ci-grp': {
      concept: 'coupling',
      ask: ['没有直接搭线，回路怎样闭合？', 'How can the loop close without a jumper?'],
      look: [
        '沿橙色箭头从右侧端口找到端接的 CDN 和参考面。另看主机下方的绝缘支座，机壳与金属面之间也有分布电容。',
        'Follow the orange arrows to the terminated CDN and reference plane. Notice the insulating support under the EUT. Stray capacitance also exists between its enclosure and the plane.',
      ],
      why: [
        '高频下，分布电容和线束可共同构成回流网络。',
        'At RF, stray capacitances and harnesses can form a return network.',
      ],
      boundary: [
        '支撑、线长与耦合器布置按所选注入方法核对，勿新增接地跳线。',
        'Check support, lead length and coupling arrangement for the method. Do not add grounding jumpers.',
      ],
      story: [
        '两片金属隔着空气也能构成电容。电压快速变化时，这种看不见的耦合能让回路中出现电流。橙线只描出一种可能的回流方式。',
        'Two metal surfaces separated by air can form a capacitor. A rapidly changing voltage can drive current through this coupling. The orange line traces one possible return.',
      ],
    },
  },
  dips: {
    'ci-eut': {
      concept: 'hold',
      ask: ['输入掉了，输出还能维持吗？', 'Can output continue when input drops?'],
      look: [
        '盯住主机状态灯，比较变色前、变色时和恢复后的功能记录。',
        'Use the status light to separate before, during and after records.',
      ],
      why: [
        '储能、电源转换和后备切换共同决定掉电期间的表现。',
        'Storage, conversion and backup transfer determine ride-through.',
      ],
      boundary: [
        '回到实际设备的预定功能判据，不能用状态灯恢复替代输出核验。',
        'Verify specified outputs. A restored light alone cannot show recovery.',
      ],
      story: [
        '水龙头短暂停水，水箱里的水还能用一会儿。供电下降时，储能电容或后备电源能否接上，取决于负载、可用能量和切换时间。',
        'A tank can keep water flowing briefly when the tap stops. During a dip, the load, available stored energy and transfer time determine whether power continues.',
      ],
    },
    'ci-generator': {
      concept: 'dip',
      ask: ['短时中断和暂降差在哪里？', 'How does an interruption differ from a dip?'],
      look: [
        '看发光的供电线变暗。用小图比较剩余量，主动画未绘制正弦瞬时值。',
        'The supply guide dims. Compare residual voltage in the inset. The main scene does not plot instantaneous AC.',
      ],
      why: [
        '剩余量决定还有多少输入电压，持续时间决定系统需要支撑多久。',
        'Residual level describes available input. Duration defines how long the system must bridge the event.',
      ],
      boundary: [
        '区分百分比表示剩余量还是下降量，周期换算还取决于电源频率。',
        'Distinguish residual percentage from drop percentage. Cycle duration depends on frequency.',
      ],
      story: [
        '把水龙头关小和完全关掉，水箱收到的补水量不同。发生器也能暂时降低或切断输入。比较两种情况时，要同时看还剩多少电压、持续了多久。',
        'Partly closing a tap and shutting it completely have different effects on a tank. The generator can reduce or interrupt input power. Compare both residual voltage and duration.',
      ],
    },
    'ci-cdn': {
      concept: 'dip',
      ask: ['中间盒体是不是在注入脉冲？', 'Is the middle box injecting a pulse?'],
      look: [
        '这里共用传导台的盒体，观察供电路径整体变暗。',
        'Watch the entire supply path dim. The bench reuses a housing.',
      ],
      why: [
        '这一模式表示供电电压变化，图中的盒体没有单独的脉冲注入含义。',
        'The event changes the supply voltage. The housing represents no separate pulse injection.',
      ],
      boundary: [
        '实际供电切换按暂降试验方法接线，不沿用 EFT 耦合方式。',
        'Use the dip test supply arrangement. Do not copy EFT coupling.',
      ],
      story: [
        '想象调暗房间里的灯。这里观察的是供电本身暂时变弱。中间盒体沿用共用台架的外形，亮线表示供电状态，不能据此把它接成脉冲群的耦合网络。',
        'Think of dimming a lamp. Here the supply itself falls temporarily. The shared bench retains the box shape and line brightness illustrates the supply state. Do not infer an EFT network connection from it.',
      ],
    },
    'ci-grp': {
      concept: 'hold',
      ask: ['参考面能帮助设备维持供电吗？', 'Can the reference plane supply hold-up energy?'],
      look: [
        '看共用台架与主机，找到真正输入能量的交流供电路径。',
        'Distinguish the shared bench from the actual AC power path.',
      ],
      why: [
        '维持供电依赖可用储能，不应把金属地板当成供电返回支路。',
        'Ride-through depends on available storage. The floor is not a supply-return branch.',
      ],
      boundary: [
        '按实际供电结构记录输入、后备电源和接地，保持安全措施。',
        'Document input, backup and grounding. Preserve safeguards.',
      ],
      story: [
        '金属板更像试验台的底座。停水时真正能供水的是储水箱。设备在暂降期间能支撑多久，要看可用储能、负载与后备切换。',
        'The metal plane belongs to the setup. A tank is what keeps water flowing during an interruption. Available energy, load and backup transfer determine how long the device can run.',
      ],
    },
  },
  pfmf: {
    'mag-coil': {
      concept: 'axis',
      ask: ['为什么线圈换向后还要再观察一次？', 'Why repeat after changing the coil axis?'],
      look: [
        '用轴向按钮转动大线圈。场沿线圈法线交替换向。',
        'Rotate the large coil with the axis control. The field alternates along its normal.',
      ],
      why: [
        '改变轴向会改变穿过固定回路的磁通，也可能改变磁敏器件响应。',
        'Axis changes alter the flux through fixed loops and may change sensor response.',
      ],
      boundary: [
        '记录轴向、实际工作状态和受影响的功能。',
        'Log each axis, operating state and affected function.',
      ],
      story: [
        '像把网兜迎着风或侧着放，穿过开口的量会变。交变磁场穿过设备内的线缆回路时，磁通的变化能感应出电压。',
        'A net intercepts different amounts of wind face-on and edge-on. Changing magnetic flux through a wiring loop can induce a voltage.',
      ],
    },
    'mag-eut': {
      concept: 'induce',
      ask: ['为什么线缆可能拾取工频？', 'Why can leads pick up mains frequency?'],
      look: [
        '想象设备内部的信号线和返回线围成一个回路。',
        'Picture a signal and its return enclosing a loop inside the device.',
      ],
      why: [
        '交变磁通产生感应电压。分开的导线通常会围出更大的有效面积。',
        'Changing flux induces voltage. Separated wires can enclose more effective area.',
      ],
      boundary: [
        '按规定放置线缆，区分真实输入变化、磁感应和电源串入。',
        'Preserve specified routing. Separate input changes, induction and supply ripple.',
      ],
      story: [
        '把去线和回线想成一个线框。交变磁场穿过线框时，回路中会出现感应电压。导线分得越开，包围的面积可能越大，读数越容易出现工频起伏。',
        'Think of outward and return wires as a loop. A changing magnetic field through it induces a voltage. Separating the leads can enlarge the area and increase line-frequency pickup.',
      ],
    },
    'mag-grp': {
      concept: 'loop',
      ask: ['有一块金属板，磁场就被挡住了吗？', 'Will the metal plane block the field?'],
      look: [
        '观察约定的参考面和线圈。场箭头表示方向，没有显示屏蔽效能。',
        'Inspect plane and coil. Arrows indicate direction, not shielding effectiveness.',
      ],
      why: [
        '材料磁性和涡流都会影响场分布。仅有导电性不能证明工频磁屏蔽。',
        'Magnetic properties and eddy currents affect distribution. Conductivity alone cannot establish shielding.',
      ],
      boundary: [
        '核对场地背景与线圈校准。参考面按方法保持。',
        'Check background and coil calibration. Preserve the specified plane.',
      ],
      story: [
        '能遮住光的薄金属板，未必能有效挡住工频磁场。板材、厚度和位置都会影响结果。先找出设备里的敏感回路，再看磁场怎样穿过它。',
        'A sheet that blocks light may offer little shielding at power frequency. Material, thickness and position all matter. Locate sensitive loops and consider how the field passes through them.',
      ],
    },
  },
  'prox-mag': {
    'mag-loop': {
      concept: 'magnetic',
      ask: ['为什么使用小环逐处照射？', 'Why expose different sites with a small loop?'],
      look: [
        '看小环贴近面板不同区域，频点随示例变化。',
        'Follow the small loop across the panel and read the example frequencies.',
      ],
      why: [
        '小环产生的场在近处随位置变化很快，局部线圈和器件可能拾取不同的磁通。',
        'The near field varies rapidly with position. Nearby parts may link different flux.',
      ],
      boundary: [
        '核对探头校准、参考位置、距离和方向，不能由动画估算实测值。',
        'Verify probe calibration, reference points, spacing and orientation.',
      ],
      story: [
        '两只小线圈靠近时，一个线圈的磁通能穿过另一个。移动发射环会改变重叠的位置和方向，因此面板不同区域的响应可能很不一样。',
        'With two nearby loops, some flux from one links the other. Moving the transmitting loop changes the overlap and orientation. Different panel regions can respond differently.',
      ],
    },
    'mag-eut': {
      concept: 'selectivity',
      ask: ['同一位置换频率，响应会一样吗？', 'Does the same site respond equally at every frequency?'],
      look: [
        '看发射环扫过显示区域。独立记录位置和频率才能分清影响。',
        'Observe the loop crossing the display. Record site and frequency independently.',
      ],
      why: [
        '感应线圈、排线和输入电容可能构成频率选择性网络。',
        'Pickup coils, flex traces and input capacitance can form a selective network.',
      ],
      boundary: [
        '明确容易受扰的功能及监测方式，单个频点不能代表所有适用组合。',
        'Define susceptible functions and monitoring. A single frequency cannot cover every case.',
      ],
      story: [
        '轻推秋千时，推的节奏对了，摆幅就可能特别大。设备里的线圈、电容和连接线也可能在某段频率对外来磁场格外敏感。',
        'A swing responds strongly when pushed at the right rhythm. A coil, capacitance and wiring in the device can likewise make one band especially sensitive to magnetic fields.',
      ],
    },
    'mag-grp': {
      concept: 'induce',
      ask: ['金属附近的局部场还和空气中一样吗？', 'Does a metal surface alter the local field?'],
      look: [
        '看发射环与周边金属的相对位置，示意的场线没有计算金属中的电流。',
        'Inspect nearby metal. The field graphic does not solve for currents in it.',
      ],
      why: [
        '交变磁场可在导体中感应电流，反过来改变局部场分布。',
        'Alternating flux can drive currents in a conductor which change the local field.',
      ],
      boundary: [
        '核查周围金属、支撑和间距，不能用临时加板替代设计验证。',
        'Check surrounding metal, support and spacing. An improvised plate cannot validate a design.',
      ],
      story: [
        '把变化的磁场靠近一块金属，金属里可能出现环流。这些电流也会产生磁场，改变附近的分布。要复现同一点的现象，周边金属的位置也要记录。',
        'A changing field can induce circulating currents in a nearby metal sheet. Their own fields may alter the local pattern. Record nearby metal positions when reproducing a sensitive spot.',
      ],
    },
  },
};
