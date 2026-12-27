import { atlas, equipment, type Part } from './surfaceAtlas';

export function finishNetwork(body: Part, panel: Part, kind: 'LISN' | 'CDN') {
  const { tile, coat, rect, round, disc, screw, socket, badge, vent, cover } = atlas(384, 192);
  const lisn = kind === 'LISN';
  const face = tile([0, 0, 256, lisn ? 160 : 72], () => {
    const h = lisn ? 160 : 72;
    rect(0, 0, 256, h, equipment.steel, '#ffffff', '#96aabd');
    round(3, 3, 250, h - 6, 9, equipment.panel, '#162f45');
    for (const x of [12, 244]) for (const y of [12, h - 12]) screw(x, y);
    if (lisn) {
      round(24, 34, 208, 3, 1, equipment.amber);
      badge(kind, 24, 6, 70, 26, equipment.panel);
      // Recessed outlet and knurled measuring connector. No rating markings.
      rect(28, 51, 93, 90, '#576a74', '#263642');
      rect(31, 54, 87, 84, '#192630');
      disc(74, 96, 39, '#5c6972');
      disc(74, 96, 36, '#0d1924');
      disc(74, 97, 29, '#2a3942');
      for (const x of [59, 89]) disc(x, 96, 5, '#08101a');
      for (const y of [65, 118]) rect(70, y, 8, 10, '#d7c89a');
      socket(184, 87, 24);

      for (const x of [157, 211]) {
        disc(x, 126, 8, '#84949a');
        disc(x, 126, 6, x < 184 ? '#18212b' : '#ab503f');
        disc(x, 126, 2.5, '#13191d');
      }
    } else {
      badge(kind, 19, 16, 67, 32, equipment.panel);
      round(31, 49, 42, 4, 2, equipment.amber);
      socket(123, 36, 23);
      socket(198, 36, 23);
    }
  });
  const side = tile([256, 0, 128, 88], () => {
    cover(128, 88, equipment.panel);
    // Leave the cable termination clear of the ventilation slots.
    const center = lisn ? 52 : 64;
    socket(center, lisn ? 37 : 35, 14);
    for (let i = 0; i < 14; i++) {
      if (Math.abs(17 + 7 * i - center) < 18) continue;
      vent(15 + 7 * i, 18, 4, 18);
    }
  });
  const lid = tile([256, 88, 128, 104], () => {
    cover(128, 104);
    for (let i = 0; i < 6; i++) vent(32, 16 + i * 5, 64, 2.2);
    badge(kind, 24, 58, 80, 31, equipment.panel);
    round(30, 64, 4, 19, 2, equipment.amber);
  });
  const rim = tile([0, 160, 256, 32], () => {
    rect(0, 0, 256, 32, '#edf4ff', '#d4e3f1', '#b6cbe1');
    rect(0, 26, 256, 2, equipment.panel);
  });
  coat(body, [side, side, lid, rim, rim, side], 'case');
  panel.castShadow = true;
  coat(panel, [rim, rim, rim, rim, face, rim], 'case');
}

export function finishClamp(trough: Part) {
  const { tile, coat, rect, screw, badge } = atlas(512, 96);
  const lid = tile([0, 0, 432, 56], () => {
    rect(0, 0, 432, 56, '#486c88', '#355873', '#21435b');
    rect(5, 11, 422, 35, '#b77946', '#f8d4a1', '#d5955a');
    for (const x of [30, 386]) rect(x, 0, 15, 56, equipment.amber);
    badge('EFT', 184, 16, 64, 24);
    for (const y of [7, 48]) rect(0, y, 432, 2, '#795237', '#ffe2ba');
    for (let i = 0; i < 7; i++) {
      const x = 16 + i * 65;
      rect(x, 1, 28, 9, '#435160', '#f2f6f6', '#667380');
      rect(x + 13, 1, 2, 9, '#364048');
    }
    for (const x of [9, 423]) for (const y of [15, 41]) screw(x, y, 3);
  });
  const side = tile([0, 56, 432, 40], () => {
    rect(0, 0, 432, 40, '#557d96', equipment.panel, '#132e41');
    for (const x of [30, 386]) rect(x, 0, 15, 14, equipment.amber);
    rect(0, 13, 432, 4, '#35291e', '#cb8a4b');
    rect(0, 17, 432, 23, '#b9c6cf', '#718997', '#394a57');
    for (const x of [50, 202, 354]) {
      rect(x, 5, 28, 29, '#253845');
      rect(x + 2, 6, 24, 26, '#f0f4f5', '#738390', '#d8e0e2');
      rect(x + 4, 13, 20, 9, '#314754', '#f2f3ed', '#536471');
      screw(x + 14, 27, 3);
    }
  });
  const end = tile([432, 0, 80, 56], () => {
    rect(0, 0, 80, 56, '#40647f', '#23445b', '#6d8293');
    rect(0, 12, 80, 5, equipment.amber);
    // The HV port is a physical connector on the rear edge of this lid.
    for (const x of [10, 70]) screw(x, 32, 4);
  });
  trough.userData.focusBody = 'wide';
  trough.castShadow = true;
  coat(trough, [end, end, lid, lid, side, side], 0.42, 0.32);
}


export function finishGun(barrel: Part, grip: Part) {
  const { tile, coat, rect, disc, screw, label } = atlas(384, 192);
  const side = tile([0, 0, 288, 92], () => {
    rect(0, 0, 288, 92, '#85929a', '#364b5c', '#182a38');
    rect(0, 16, 288, 60, '#f3f5f2', '#d4dce1', '#98abb9');
    rect(0, 62, 288, 9, equipment.panel);
    rect(200, 62, 60, 9, equipment.amber);
    for (const x of [0, 260]) {
      rect(x, 0, 28, 92, '#607384', '#192d3b', '#0c1926');
      for (let i = 0; i < 3; i++) rect(x + 4 + i * 8, 0, 3, 92, '#17212b');
    }
    for (const x of [39, 249]) for (const y of [26, 54]) screw(x, y, 3);
    for (let i = 0; i < 6; i++) rect(53 + i * 9, 28, 5, 25, '#182c39');
    label('ESD', 159, 50, 25, '#18374b');
    rect(146, 29, 5, 21, equipment.amber);
  });
  const back = tile([288, 0, 96, 96], () => {
    rect(0, 0, 96, 96, '#566572', '#172638');
    rect(11, 13, 74, 41, '#0c1521');
    rect(17, 18, 62, 30, '#88ced1', '#549b9c');
    label('ESD', 33, 38, 14, '#123345');
    for (const x of [24, 48, 72]) {
      disc(x, 71, 10, '#0c1924');
      disc(x, 70, 8, x === 48 ? '#379897' : '#9aafb9');
    }
  });
  const handle = tile([0, 92, 72, 100], () => {
    rect(0, 0, 72, 100, '#276978', '#132936', '#0e1e2a');
    for (let i = 0; i < 9; i++) rect(10, 24 + i * 7, 52, 4, '#596d76', '#0a1820');
    rect(0, 91, 72, 5, equipment.amber);
    screw(36, 14);
  });
  const collar = tile([72, 92, 96, 100], () => {
    rect(0, 0, 96, 100, '#62737e', '#142330');
    for (let i = 0; i < 5; i++) disc(48, 50, 43 - 6 * i, i % 2 ? '#a8b6bf' : '#192631');
  });
  const cover = tile([168, 96, 216, 96], () => {
    rect(0, 0, 216, 96, '#243344', '#556774', '#1b3445');
    rect(24, 17, 168, 62, '#152530');
    for (let i = 0; i < 8; i++) rect(33, 23 + i * 6.5, 150, 3, '#47616e');
  });
  barrel.castShadow = grip.castShadow = true;
  coat(barrel, [side, side, cover, cover, back, collar], 'case');
  coat(grip, [handle], 'case');
}

export function createAntennaFinish() {
  const { tile, coat, rect, screw } = atlas(128, 128);
  const horn = tile([0, 0, 128, 48], () => {
    rect(0, 0, 128, 48, '#ffedbd', '#dfb974', '#bf894b', '#57351a');
    rect(0, 4, 128, 2, '#805426', '#f2d7a3');
    for (const x of [3, 123]) {
      rect(x, 0, 2, 48, '#936139');
      rect(x + 2, 0, 1, 48, '#f0cd91');
    }
    for (const x of [12, 115]) screw(x, 8, 1.65);
  });
  const wing = tile([0, 48, 128, 48], () => {
    rect(0, 0, 128, 48, '#4b5f6c', '#9cabb1', '#d0d8dc', '#647683');
    rect(0, 0, 128, 7, '#b98b42', '#4e3c25');
    rect(0, 7, 128, 2, '#344551');
    rect(0, 41, 128, 5, '#263b48', '#becbd3', '#263b48');
  });
  const rod = tile([0, 96, 16, 32], () => {
    rect(0, 0, 16, 32, '#b2c3cd', '#e7edf0', '#8596a3');
    for (const y of [0, 28]) rect(0, y, 16, 4, '#2a3c47');
    rect(0, 14, 16, 4, '#a77535');
  });
  const spar = tile([16, 96, 16, 32], () => {
    rect(0, 0, 16, 32, '#516574', '#263843', '#8ca3b1');
    for (const y of [3, 20, 26]) rect(0, y, 16, 2, '#dee5eb');
  });
  const feed = tile([32, 96, 48, 32], () => {
    rect(0, 0, 48, 32, '#b4c8d9', equipment.panel);
    rect(4, 2, 3, 28, equipment.amber);
    for (const x of [11, 41]) for (const y of [6, 26]) screw(x, y, 2);
  });
  const carriage = tile([80, 96, 48, 32], () => {
    rect(0, 0, 48, 32, '#e8f3fe', equipment.steel);
    for (const x of [7, 41]) for (const y of [7, 25]) screw(x, y, 2.5);
    for (const x of [11, 34]) {
      rect(x, 0, 3, 32, '#143745');
      rect(x, 0, 1, 32, '#89afb4');
    }
    rect(15, 6, 18, 20, '#aec3c8', '#3b5663');
    rect(16, 8, 16, 16, '#183745');
    rect(18, 15, 12, 2, equipment.amber);
  });
  const tiles = { horn, wing, rod, spar, feed, carriage };
  return (part: Part, finish: keyof typeof tiles) => {
    // Mirror the full-width tile over adjacent horn facets instead of
    // stretching a quarter-width screw pattern across each aperture wall.
    if (finish === 'horn') {
      const uv = part.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, Math.round(uv.getX(i) * 4) % 2);
    }
    if (finish === 'carriage' || finish === 'feed') {
      coat(part, finish === 'carriage' ? [feed, feed, feed, feed, carriage, carriage] : [feed], 'case');
    } else {
      coat(part, [tiles[finish]], 0.46, 0.31);
    }
    part.material.flatShading = finish === 'horn' || finish === 'wing';
  };
}
