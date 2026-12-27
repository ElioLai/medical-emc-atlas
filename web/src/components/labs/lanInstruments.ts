import { atlas, equipment, type Part } from './surfaceAtlas';

// One local atlas, no downloaded images. Large labels remain legible on the
// top of each chassis when looking down at the horizontal reference plane.
export function finishLanInstruments(aan: Part, partner: Part, receiver: Part, rack: Part) {
  const { tile, coat, ctx, rect, round, cover, screw, dial, vent, disc, label, badge } = atlas(1024, 768);
  const { panel, trim, amber } = equipment;
  const side = tile([0, 0, 240, 164], () => {
    cover(240, 164);
    for (const x of [30, 100]) for (let i = 0; i < 13; i++) vent(x, 42 + i * 6, 56, 3.2);
    badge('EMC', 176, 109, 42, 18);
  });
  const back = tile([242, 0, 256, 164], () => {
    cover(256, 164);
    for (let i = 0; i < 12; i++) vent(35, 36 + i * 7, 100, 4);
    round(167, 86, 56, 42, 6, panel);
    rect(183, 98, 24, 16, '#122633');
  });
  const aanTop = tile([502, 0, 320, 220], () => {
    cover(320, 220);
    round(18, 16, 284, 188, 9, '#1d4059', '#142e44');
    badge('AAN', 73, 24, 174, 66, '#106e8b');
    label('150 Ω   /   CM', 89, 119, 21);
    rect(0, 96, 44, 32, '#007fbc');
    rect(276, 96, 44, 32, amber);
    label('EUT', 15, 158, 21);
    label('AE', 265, 158, 21);
    badge('RF', 126, 159, 68, 34, '#15835c');
    rect(155, 195, 10, 25, '#19986b');
  });
  const aanFront = tile([0, 168, 320, 140], () => {
    rect(0, 0, 320, 140, '#2b536a', '#173447', '#102636');
    for (const x of [10,310]) for (const y of [10,130]) screw(x, y, 4.5);
    rect(12, 26, 296, 3, '#80c5d3');
    label('AAN', 28, 81, 27);
    label('RF OUT', 205, 79, 20);
    disc(160, 69, 24, '#112530');
    disc(160, 69, 21, '#86a4b1');
    rect(22, 111, 278, 3, '#90ebcf');
  });
  coat(aan, [side, side, aanTop, side, aanFront, back], 'case');

  const peerTop = tile([0, 312, 360, 230], () => {
    rect(0, 0, 360, 230, '#42597b', '#253b5b');
    for (const x of [14, 346]) for (const y of [14, 216]) screw(x, y, 5);
    for (let i=0;i<14;i++) vent(221, 47 + 9*i, 95, 4);
    badge('AE', 36, 49, 146, 82, '#143049');
    label('LINK PARTNER', 31, 168, 21, '#c4e3ff');
    rect(0, 199, 360, 6, amber);
  });
  const peerFace = tile([322, 224, 420, 132], () => {
    rect(0, 0, 420, 132, '#253c55', '#13273e');
    rect(0, 5, 420, 5, amber);
    label('AE', 15, 77, 28);
    for (let j=0;j<8;j++) {
      const x = 66 + j*43;
      round(x, 49, 38, 32, 3, '#b9c8d5');
      rect(x+4, 52, 30, 23, '#061626');
      rect(x+12, 73, 14, 6, '#061626');
      for(let i=0;i<8;i++) rect(x+7+i*3.1, 52, 1.6, 7, '#f1c569');
      disc(x+8, 40, 3.3, j%2 ? '#587680' : '#55efb8');
      label(String(j+1), x+15, 105, 12);
    }
  });
  coat(partner, [side, side, peerTop, side, peerFace, back], 'case');

  const face = tile([0, 546, 512, 218], () => {
    cover(512, 218);
    rect(20, 18, 472, 25, panel);
    label('EMI RECEIVER', 32, 37, 16);
    label('LAN    /    RF IN', 360, 37, 15, '#8ff6da');
    round(73, 49, 298, 151, 6, '#374c5b');
    rect(79, 55, 286, 139, '#081b2a');
    for(let i=0;i<9;i++) rect(92+i*32, 63, 1, 107, '#294654');
    for(let i=0;i<6;i++) rect(92, 63+i*21, 255, 1, '#294654');
    // Illustrative trace, without a mains limit line or a pass/fail claim.
    ctx.beginPath();
    for(let i=0;i<=255;i++) {
      const peak = (center: number, width: number) => Math.exp(-(((i-center)/width)**2));
      const v=152-57*peak(38,5)-34*peak(67,8)-67*peak(128,3)-41*peak(175,7)-10*Math.sin(i*.67)**2;
      if(i) ctx.lineTo(92+i, v);
      else ctx.moveTo(92,v);
    }
    ctx.strokeStyle = '#52e0de';
    ctx.lineWidth = 2.8;
    ctx.stroke();
    label('150 kHz   –   30 MHz     DEMO', 96, 186, 14, '#d5f6fb');
    label('RF IN', 20, 143, 13, panel);
    for (let i=0;i<3;i++) for(let j=0;j<4;j++) round(389+24*j, 58+17*i, 19, 12, 3, trim);
    dial(435, 146, 26, '#77cbd5');
    for(let i=0;i<3;i++) round(390+32*i,182,26,12,3,i===1?'#15ac8f':trim);
  });
  const lid = tile([514, 548, 344, 216], () => {
    cover(344, 216);
    badge('EMI', 17, 74, 140, 64);
    for (let i=0;i<14;i++) vent(196, 47+i*9, 110, 4);
  });
  const drawer = tile([364, 362, 368, 180], () => {
    cover(368, 180);
    for(const y of [36, 108]) {
      round(16,y-13,336,59,4,'#98aec2','#cedbe4');
      round(116,y+2,136,16,7,panel,trim);
      screw(330,y+12,4);
    }
  });
  coat(receiver,[side,side,lid,side,face,back],'case');
  coat(rack,[side,side,side,side,drawer,back],'case');
}
